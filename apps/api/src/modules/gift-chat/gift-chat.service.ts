import { Injectable } from "@nestjs/common";
import { ERROR_CODES, type GiftChatSummary, type GiftMessage, type Page } from "@santaswipe/contracts";
import { z } from "zod";
import {
  ChatDigestState,
  ExchangesPort,
  NotificationOutbox,
  type ChatAccess,
  type ChatSide,
} from "../../contracts/ports";
import { decodeCursor, encodeCursor } from "../../shared/cursor";
import { Database, iso, isoRequired, one, type Queryable } from "../../shared/db";
import { conflict, notFound } from "../../shared/errors";
import { RateLimiter } from "../../shared/rate-limiter";

const cursorSchema = z.object({ t: z.string(), id: z.uuid() });

interface ThreadRow {
  giver_blocked_at: Date | null;
  recipient_blocked_at: Date | null;
  giver_read_until: Date | null;
  recipient_read_until: Date | null;
  giver_read_action_at: Date | null;
  recipient_read_action_at: Date | null;
}

interface MessageRow {
  id: string;
  author_side: ChatSide;
  client_message_id: string;
  body: string;
  created_at: Date;
}

const col = (side: ChatSide) => (side === "GIVER" ? "giver" : "recipient");
const other = (side: ChatSide): ChatSide => (side === "GIVER" ? "RECIPIENT" : "GIVER");

/**
 * Анонимные чаты назначений. Доступ — только по личному handle своей стороны.
 * В ответах нет userId, имени или аватара Санты; сообщения помечены лишь
 * флагом mine. Социальные блокировки по userId сюда не влияют вовсе —
 * иначе по ним можно было бы проверить, кто чей Санта (раздел 7 ТЗ).
 */
@Injectable()
export class GiftChatService extends ChatDigestState {
  constructor(
    private readonly db: Database,
    private readonly exchanges: ExchangesPort,
    private readonly outbox: NotificationOutbox,
    private readonly limiter: RateLimiter,
  ) {
    super();
  }

  private async access(db: Queryable, handle: string, userId: string): Promise<ChatAccess> {
    const access = await this.exchanges.getChatAccess(db, handle, userId);
    if (!access) throw notFound("Чат не найден");
    return access;
  }

  private async thread(db: Queryable, assignmentId: string, lock = false): Promise<ThreadRow | null> {
    return one<ThreadRow>(db, `SELECT * FROM gift_threads WHERE assignment_id = $1${lock ? " FOR UPDATE" : ""}`, [assignmentId]);
  }

  private isBlocked(thread: ThreadRow | null): boolean {
    return Boolean(thread?.giver_blocked_at || thread?.recipient_blocked_at);
  }

  async list(userId: string): Promise<Page<GiftChatSummary>> {
    const accesses = await this.exchanges.listChatAccess(this.db, userId);
    const items: GiftChatSummary[] = [];
    for (const access of accesses) {
      const thread = await this.thread(this.db, access.assignmentId);
      const stats = await one<{ unread: number; last_at: Date | null }>(
        this.db,
        `SELECT count(*) FILTER (WHERE author_side = $2 AND ($3::timestamptz IS NULL OR created_at > $3))::int AS unread,
                max(created_at) AS last_at
         FROM gift_messages WHERE assignment_id = $1`,
        [access.assignmentId, other(access.side), thread?.[`${col(access.side)}_read_until`] ?? null],
      );
      const closed = access.groupState === "COMPLETED" || access.groupState === "CANCELLED";
      items.push({
        handle: access.handle,
        direction: access.side === "GIVER" ? "outgoing" : "incoming",
        groupId: access.groupId,
        groupName: access.groupName,
        // Во входящем чате имя не отдаём вовсе, а не только скрываем на клиенте.
        recipientName: access.side === "GIVER" ? access.recipientName : null,
        unreadCount: stats?.unread ?? 0,
        lastMessageAt: iso(stats?.last_at),
        status: this.isBlocked(thread) || !access.counterpartActive ? "unavailable" : closed ? "closed" : "active",
        blockedByMe: Boolean(thread?.[`${col(access.side)}_blocked_at`]),
      });
    }
    items.sort((a, b) => (b.lastMessageAt ?? "").localeCompare(a.lastMessageAt ?? ""));
    return { items, nextCursor: null };
  }

  async messages(handle: string, userId: string, cursor: string | undefined, limit: number): Promise<Page<GiftMessage>> {
    const access = await this.access(this.db, handle, userId);
    const before = decodeCursor(cursorSchema, cursor);
    const rows = await this.db.query<MessageRow>(
      `SELECT id, author_side, client_message_id, body, created_at FROM gift_messages
       WHERE assignment_id = $1 AND ($2::timestamptz IS NULL OR (created_at, id) < ($2::timestamptz, $3::uuid))
       ORDER BY created_at DESC, id DESC
       LIMIT $4`,
      [access.assignmentId, before?.t ?? null, before?.id ?? null, limit + 1],
    );
    const page = rows.slice(0, limit);
    const last = page[page.length - 1];
    return {
      items: page.map((m) => this.toMessage(m, access.side)),
      nextCursor: rows.length > limit && last ? encodeCursor({ t: isoRequired(last.created_at), id: last.id }) : null,
    };
  }

  private toMessage(m: MessageRow, mySide: ChatSide): GiftMessage {
    const mine = m.author_side === mySide;
    return { id: m.id, clientMessageId: mine ? m.client_message_id : null, body: m.body, createdAt: isoRequired(m.created_at), mine };
  }

  async send(handle: string, userId: string, input: { clientMessageId: string; body: string }): Promise<GiftMessage> {
    this.limiter.hit(`chat-send:${userId}`, 20, 60_000);
    return this.db.transaction(async (tx) => {
      const access = await this.access(tx, handle, userId);
      if (access.groupState !== "DRAWN") throw conflict(ERROR_CODES.CHAT_CLOSED, "Обмен завершён, новые сообщения закрыты");

      await tx.query(`INSERT INTO gift_threads (assignment_id) VALUES ($1) ON CONFLICT DO NOTHING`, [access.assignmentId]);
      const thread = await this.thread(tx, access.assignmentId, true);
      if (this.isBlocked(thread) || !access.counterpartActive) {
        throw conflict(ERROR_CODES.CHANNEL_UNAVAILABLE, "Канал недоступен");
      }

      const inserted = await one<MessageRow>(
        tx,
        `INSERT INTO gift_messages (assignment_id, author_side, client_message_id, body) VALUES ($1, $2, $3, $4)
         ON CONFLICT (assignment_id, author_side, client_message_id) DO NOTHING
         RETURNING id, author_side, client_message_id, body, created_at`,
        [access.assignmentId, access.side, input.clientMessageId, input.body],
      );
      if (!inserted) {
        // Повтор отправки после сбоя сети: возвращаем уже принятое сообщение.
        const existing = await one<MessageRow>(
          tx,
          `SELECT id, author_side, client_message_id, body, created_at FROM gift_messages
           WHERE assignment_id = $1 AND author_side = $2 AND client_message_id = $3`,
          [access.assignmentId, access.side, input.clientMessageId],
        );
        return this.toMessage(existing!, access.side);
      }

      await this.outbox.scheduleChatDigest(tx, {
        assignmentId: access.assignmentId,
        side: other(access.side),
        userId: access.counterpartId,
      });
      return this.toMessage(inserted, access.side);
    });
  }

  /** Отметка чтения своей стороны. Курсор только растёт. */
  async markRead(handle: string, userId: string, lastMessageId: string): Promise<void> {
    const access = await this.access(this.db, handle, userId);
    const message = await one<{ created_at: Date }>(
      this.db,
      `SELECT created_at FROM gift_messages WHERE id = $1 AND assignment_id = $2`,
      [lastMessageId, access.assignmentId],
    );
    if (!message) throw notFound("Сообщение не найдено");
    const c = col(access.side);
    await this.db.query(
      `INSERT INTO gift_threads (assignment_id, ${c}_read_until, ${c}_read_action_at) VALUES ($1, $2, now())
       ON CONFLICT (assignment_id) DO UPDATE SET
         ${c}_read_until = GREATEST(COALESCE(gift_threads.${c}_read_until, $2), $2),
         ${c}_read_action_at = now()`,
      [access.assignmentId, message.created_at],
    );
  }

  /** Блокировка канала по своему handle: без userId, без социальной блокировки. */
  async block(handle: string, userId: string): Promise<void> {
    const access = await this.access(this.db, handle, userId);
    const c = col(access.side);
    await this.db.query(
      `INSERT INTO gift_threads (assignment_id, ${c}_blocked_at) VALUES ($1, now())
       ON CONFLICT (assignment_id) DO UPDATE SET ${c}_blocked_at = COALESCE(gift_threads.${c}_blocked_at, now())`,
      [access.assignmentId],
    );
  }

  async unreadForDigest(db: Queryable, assignmentId: string, side: ChatSide) {
    const thread = await this.thread(db, assignmentId);
    const c = col(side);
    const row = await one<{ unread: number }>(
      db,
      `SELECT count(*)::int AS unread FROM gift_messages
       WHERE assignment_id = $1 AND author_side = $2 AND ($3::timestamptz IS NULL OR created_at > $3)`,
      [assignmentId, other(side), thread?.[`${c}_read_until`] ?? null],
    );
    const readAction = thread?.[`${c}_read_action_at`];
    return {
      unread: row?.unread ?? 0,
      readRecently: Boolean(readAction && Date.now() - new Date(readAction).getTime() < 60_000),
      blocked: this.isBlocked(thread),
    };
  }
}
