import { Injectable, Logger, type OnModuleInit } from "@nestjs/common";
import {
  ERROR_CODES,
  MIN_MEMBERS,
  memberLimit,
  type Exclusion,
  type MyAssignment,
  type Page,
  type Progress,
  type RevealPair,
} from "@santaswipe/contracts";
import {
  ExchangesPort,
  GroupsPort,
  NotificationOutbox,
  ProfileDirectory,
  UserDirectory,
  type ChatAccess,
  type GroupRecord,
} from "../../contracts/ports";
import { randomToken, secureShuffle } from "../../shared/crypto";
import { Database, iso, one, type Queryable } from "../../shared/db";
import { AppError, conflict, forbidden, notFound, unprocessable } from "../../shared/errors";
import { withIdempotency } from "../../shared/idempotency";
import { plural } from "../../shared/plural";
import { WishlistService } from "../groups/wishlist.service";
import { buildAllowed, checkConstraints, isValidAssignment, runDraw, type ConstraintCheck } from "./domain/draw";

interface AssignmentRow {
  id: string;
  group_id: string;
  giver_id: string;
  recipient_id: string;
  giver_handle: string;
  recipient_handle: string;
  bought_at: Date | null;
  received_at: Date | null;
  revealed_at: Date | null;
  published_at: Date | null;
}

const ASSIGNMENT_COLUMNS = `id, group_id, giver_id, recipient_id, giver_handle, recipient_handle,
  bought_at, received_at, revealed_at, published_at`;

function isOpen(group: GroupRecord) {
  return group.state === "OPEN" || group.state === "DRAFT";
}

function isDrawnOrLater(group: GroupRecord) {
  return group.state === "DRAWN" || group.state === "COMPLETED";
}

/** Ошибка без пар и частичных решений: только итог проверки. */
function constraintError(check: Exclude<ConstraintCheck, "OK">): AppError {
  return check === "IMPOSSIBLE"
    ? unprocessable(ERROR_CODES.DRAW_IMPOSSIBLE, "С такими запретами распределить подарки нельзя")
    : unprocessable(ERROR_CODES.CONSTRAINTS_REVEAL_PAIR, "По этим запретам можно вычислить, кто кому дарит");
}

@Injectable()
export class ExchangesService extends ExchangesPort implements OnModuleInit {
  private readonly logger = new Logger("draw");

  constructor(
    private readonly db: Database,
    private readonly groups: GroupsPort,
    private readonly wishlists: WishlistService,
    private readonly profiles: ProfileDirectory,
    private readonly users: UserDirectory,
    private readonly outbox: NotificationOutbox,
  ) {
    super();
  }

  onModuleInit() {
    // Ушедший после жеребьёвки: его даритель узнаёт, что подарок больше не нужен.
    this.groups.onWithdrawn(async (tx, groupId, userId, groupName) => {
      const row = await one<{ giver_id: string }>(
        tx,
        `SELECT giver_id FROM assignments WHERE group_id = $1 AND recipient_id = $2`,
        [groupId, userId],
      );
      if (!row) return;
      await this.outbox.notify(tx, row.giver_id, {
        type: "RECIPIENT_WITHDREW",
        title: `Ваш получатель в группе «${groupName}» прекратил участие`,
        body: "Подарок можно не покупать. Если уже купили — обсудите с организатором.",
        link: `/groups/${groupId}/assignment`,
      });
    });

    // Правка вишлиста после жеребьёвки — нейтральное уведомление дарителю.
    this.wishlists.onChanged(async (tx, groupId, ownerId) => {
      const row = await one<{ giver_id: string }>(
        tx,
        `SELECT giver_id FROM assignments WHERE group_id = $1 AND recipient_id = $2`,
        [groupId, ownerId],
      );
      if (!row) return;
      await this.outbox.notify(tx, row.giver_id, {
        type: "WISHLIST_UPDATED",
        title: "Ваш получатель обновил вишлист",
        link: `/groups/${groupId}/assignment`,
      });
    });
  }

  private async requireGroup(db: Queryable, groupId: string, userId: string, lock = false): Promise<GroupRecord> {
    const group = lock ? await this.groups.lockGroup(db, groupId) : await this.groups.getGroup(db, groupId);
    if (!group) throw notFound("Группа не найдена");
    await this.groups.assertMember(db, groupId, userId);
    return group;
  }

  private async allowedFor(db: Queryable, groupId: string, memberIds: string[]) {
    const index = new Map(memberIds.map((id, i) => [id, i]));
    const rows = await db.query<{ giver_id: string; recipient_id: string }>(
      `SELECT giver_id, recipient_id FROM exclusions WHERE group_id = $1`,
      [groupId],
    );
    const forbidden = rows.flatMap((r) => {
      const g = index.get(r.giver_id);
      const rc = index.get(r.recipient_id);
      return g === undefined || rc === undefined ? [] : [[g, rc] as const];
    });
    return buildAllowed(memberIds.length, forbidden);
  }

  // --- Запреты ---------------------------------------------------------------

  async getExclusions(groupId: string, userId: string): Promise<{ items: Exclusion[] }> {
    const group = await this.requireGroup(this.db, groupId, userId);
    if (group.organizerId !== userId) throw forbidden("Запреты видит только организатор");
    const rows = await this.db.query<{ giver_id: string; recipient_id: string }>(
      `SELECT giver_id, recipient_id FROM exclusions WHERE group_id = $1 ORDER BY giver_id, recipient_id`,
      [groupId],
    );
    return { items: rows.map((r) => ({ giverId: r.giver_id, recipientId: r.recipient_id })) };
  }

  /**
   * Сохранение запретов сразу проверяет, что распределение возможно и не
   * выдаёт пары. Состав может измениться позже — жеребьёвка проверит снова.
   */
  async saveExclusions(groupId: string, userId: string, items: Exclusion[]): Promise<{ items: Exclusion[] }> {
    return this.db.transaction(async (tx) => {
      const group = await this.requireGroup(tx, groupId, userId, true);
      if (group.organizerId !== userId) throw forbidden("Запреты задаёт только организатор");
      if (!isOpen(group)) throw conflict(ERROR_CODES.GROUP_ALREADY_DRAWN, "После жеребьёвки запреты не меняются");

      const memberIds = await this.groups.getMemberIds(tx, groupId);
      const members = new Set(memberIds);
      const unique = new Map<string, Exclusion>();
      for (const item of items) {
        if (item.giverId === item.recipientId) continue;
        if (!members.has(item.giverId) || !members.has(item.recipientId)) {
          throw unprocessable(ERROR_CODES.VALIDATION_FAILED, "В запретах есть человек не из группы");
        }
        unique.set(`${item.giverId}:${item.recipientId}`, item);
      }

      await tx.query(`DELETE FROM exclusions WHERE group_id = $1`, [groupId]);
      // Организатор поправил запреты — автожеребьёвка попробует снова.
      await tx.query(`UPDATE groups SET draw_failed_at = NULL WHERE id = $1`, [groupId]);
      for (const item of unique.values()) {
        await tx.query(`INSERT INTO exclusions (group_id, giver_id, recipient_id) VALUES ($1, $2, $3)`, [
          groupId,
          item.giverId,
          item.recipientId,
        ]);
      }

      if (memberIds.length >= MIN_MEMBERS) {
        const check = checkConstraints(await this.allowedFor(tx, groupId, memberIds), memberIds.indexOf(group.organizerId));
        if (check !== "OK") throw constraintError(check);
      }
      return { items: [...unique.values()] };
    });
  }

  // --- Жеребьёвка -------------------------------------------------------------

  /**
   * Алгоритм раздела 6 ТЗ. Вся работа — одна транзакция под блокировкой
   * группы: полный набор назначений и смена фазы сохраняются вместе или не
   * сохраняются вовсе. Клиент получает только статус.
   */
  async draw(groupId: string, userId: string, confirmWarnings: boolean, idempotencyKey: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const group = await this.requireGroup(tx, groupId, userId, true);
      if (group.organizerId !== userId) throw forbidden("Жеребьёвку запускает организатор");

      await withIdempotency(
        tx,
        {
          actorId: userId,
          route: `draw:${groupId}`,
          key: idempotencyKey,
          request: { confirmWarnings },
        },
        async () => {
          await this.drawLocked(tx, group, confirmWarnings);
          return null;
        },
      );
    });
  }

  /**
   * Жеребьёвка под уже взятой блокировкой группы. Общая для ручного запуска
   * и автоматического в drawAt.
   */
  async drawLocked(tx: Queryable, group: GroupRecord, confirmWarnings: boolean): Promise<void> {
    if (isDrawnOrLater(group)) throw conflict(ERROR_CODES.GROUP_ALREADY_DRAWN, "Жеребьёвка уже прошла");
    if (!isOpen(group)) throw conflict(ERROR_CODES.GROUP_NOT_OPEN, "Обмен отменён");

    const memberIds = await this.groups.getMemberIds(tx, group.id);
    if (memberIds.length < MIN_MEMBERS) {
      throw unprocessable(ERROR_CODES.NOT_ENOUGH_MEMBERS, `Для жеребьёвки нужно минимум ${MIN_MEMBERS} участника`);
    }
    const limit = memberLimit(group.corporate);
    if (memberIds.length > limit) {
      throw unprocessable(ERROR_CODES.GROUP_FULL, `В группе не больше ${limit} участников`);
    }

    // Готовность и вишлисты — предупреждение, а не барьер.
    const readiness = await this.groups.getReadiness(tx, group.id);
    if ((readiness.notReady > 0 || readiness.emptyWishlists > 0) && !confirmWarnings) {
      throw conflict(ERROR_CODES.DRAW_CONFIRMATION_REQUIRED, warningText(readiness.notReady, readiness.emptyWishlists));
    }

    const allowed = await this.allowedFor(tx, group.id, memberIds);
    const outcome = runDraw(allowed, memberIds.indexOf(group.organizerId), secureShuffle);
    if (!outcome.ok) throw constraintError(outcome.reason);
    if (!isValidAssignment(allowed, outcome.recipientOf)) throw new Error("Нарушены инварианты назначения");

    for (const [g, r] of outcome.recipientOf.entries()) {
      await tx.query(
        `INSERT INTO assignments (group_id, giver_id, recipient_id, giver_handle, recipient_handle)
         VALUES ($1, $2, $3, $4, $5)`,
        [group.id, memberIds[g], memberIds[r], randomToken(18), randomToken(18)],
      );
    }
    await this.groups.markDrawn(tx, group.id);

    for (const memberId of memberIds) {
      await this.outbox.enqueue(tx, {
        type: "DRAW_COMPLETED",
        userId: memberId,
        payload: { groupId: group.id, groupName: group.name },
        dedupeKey: `draw:${group.id}:${memberId}`,
      });
      await this.outbox.notify(tx, memberId, {
        type: "DRAW_COMPLETED",
        title: `Жеребьёвка в группе «${group.name}» прошла`,
        body: "Посмотрите, кому вы дарите подарок.",
        link: `/groups/${group.id}/assignment`,
      });
    }
  }

  /**
   * Задание worker: жеребьёвка в назначенную дату. Каждая группа — своя
   * транзакция, чтобы ошибка в одной не откатывала другие. Неготовность
   * участников не останавливает автозапуск. Если жеребьёвка невозможна,
   * группа помечается, а организатор получает письмо и уведомление;
   * повтор — после правки правил или запретов.
   */
  async drawDueGroups(): Promise<number> {
    const due = await this.db.query<{ id: string }>(
      `SELECT id FROM groups WHERE state = 'OPEN' AND auto_draw AND draw_failed_at IS NULL AND draw_at <= now()
       ORDER BY draw_at LIMIT 20`,
    );
    let drawn = 0;
    for (const { id } of due) {
      try {
        await this.db.transaction(async (tx) => {
          const group = await this.groups.lockGroup(tx, id);
          if (!group || group.state !== "OPEN") return;
          await this.drawLocked(tx, group, true);
          drawn++;
        });
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        await this.markAutoDrawFailed(id, error.message);
      }
    }
    return drawn;
  }

  private async markAutoDrawFailed(groupId: string, reason: string) {
    this.logger.warn(JSON.stringify({ groupId, autoDraw: "failed", reason }));
    await this.db.transaction(async (tx) => {
      const group = await this.groups.lockGroup(tx, groupId);
      if (!group || group.state !== "OPEN") return;
      await tx.query(`UPDATE groups SET draw_failed_at = now(), updated_at = now() WHERE id = $1`, [groupId]);
      await this.outbox.enqueue(tx, {
        type: "DRAW_FAILED",
        userId: group.organizerId,
        payload: { groupId, reason },
        dedupeKey: `draw-failed:${groupId}:${Date.now()}`,
      });
      await this.outbox.notify(tx, group.organizerId, {
        type: "DRAW_FAILED",
        title: `Автожеребьёвка в группе «${group.name}» не прошла`,
        body: `${reason}. Исправьте и запустите жеребьёвку вручную.`,
        link: `/groups/${groupId}`,
      });
    });
  }

  // --- Назначение и статусы ----------------------------------------------------

  async getMyAssignment(groupId: string, userId: string): Promise<MyAssignment> {
    const group = await this.requireGroup(this.db, groupId, userId);
    if (!isDrawnOrLater(group)) throw notFound("Жеребьёвка ещё не прошла");

    const outgoing = await one<AssignmentRow>(
      this.db,
      `SELECT ${ASSIGNMENT_COLUMNS} FROM assignments WHERE group_id = $1 AND giver_id = $2`,
      [groupId, userId],
    );
    const incoming = await one<AssignmentRow>(
      this.db,
      `SELECT ${ASSIGNMENT_COLUMNS} FROM assignments WHERE group_id = $1 AND recipient_id = $2`,
      [groupId, userId],
    );
    if (!outgoing || !incoming) throw notFound("Назначение не найдено");

    const ids = incoming.revealed_at ? [outgoing.recipient_id, incoming.giver_id] : [outgoing.recipient_id];
    const profiles = await this.profiles.getPublicProfiles(ids);
    const fallback = { name: "Удалённый участник", avatarPreset: "star" as const };

    return {
      outgoing: {
        recipient: profiles.get(outgoing.recipient_id) ?? fallback,
        wishlist: await this.groups.getWishlist(this.db, groupId, outgoing.recipient_id),
        chatHandle: outgoing.giver_handle,
        boughtAt: iso(outgoing.bought_at),
        revealedAt: iso(outgoing.revealed_at),
        publishedAt: iso(outgoing.published_at),
      },
      incoming: {
        chatHandle: incoming.recipient_handle,
        receivedAt: iso(incoming.received_at),
        // Личность Санты — только после его добровольного раскрытия.
        santa: incoming.revealed_at ? (profiles.get(incoming.giver_id) ?? fallback) : null,
      },
    };
  }

  /** Общий прогресс — только агрегаты, без пар и времени отдельных действий. */
  async getProgress(groupId: string, userId: string): Promise<Progress> {
    const group = await this.requireGroup(this.db, groupId, userId);
    if (group.organizerId !== userId) throw forbidden("Прогресс видит организатор");
    const row = await one<Progress>(
      this.db,
      `SELECT count(*) FILTER (WHERE bought_at IS NOT NULL)::int AS "boughtCount",
              count(*) FILTER (WHERE received_at IS NOT NULL)::int AS "receivedCount",
              count(*)::int AS "totalCount"
       FROM assignments WHERE group_id = $1`,
      [groupId],
    );
    return row ?? { boughtCount: 0, receivedCount: 0, totalCount: 0 };
  }

  /** Покупку отмечает даритель, получение — получатель. Действия идемпотентны и независимы. */
  async markGift(groupId: string, userId: string, kind: "bought" | "received"): Promise<void> {
    const group = await this.requireGroup(this.db, groupId, userId);
    if (!isDrawnOrLater(group)) throw conflict(ERROR_CODES.GROUP_NOT_DRAWN, "Жеребьёвка ещё не прошла");
    const sql =
      kind === "bought"
        ? `UPDATE assignments SET bought_at = COALESCE(bought_at, now()) WHERE group_id = $1 AND giver_id = $2 RETURNING id`
        : `UPDATE assignments SET received_at = COALESCE(received_at, now()) WHERE group_id = $1 AND recipient_id = $2 RETURNING id`;
    const rows = await this.db.query(sql, [groupId, userId]);
    if (rows.length === 0) throw notFound("Назначение не найдено");
  }

  /** Раскрытие только по личному согласию дарителя: с даты вручения или после завершения. */
  async reveal(groupId: string, userId: string, publishToGroup: boolean): Promise<void> {
    await this.db.transaction(async (tx) => {
      const group = await this.requireGroup(tx, groupId, userId);
      const allowed = group.state === "COMPLETED" || (group.state === "DRAWN" && group.giftAt.getTime() <= Date.now());
      if (!allowed) throw conflict(ERROR_CODES.REVEAL_NOT_ALLOWED, "Раскрыться можно после вручения подарков");

      const before = await one<{ id: string; recipient_id: string; revealed_at: Date | null }>(
        tx,
        `SELECT id, recipient_id, revealed_at FROM assignments WHERE group_id = $1 AND giver_id = $2 FOR UPDATE`,
        [groupId, userId],
      );
      if (!before) throw notFound("Назначение не найдено");
      await tx.query(
        `UPDATE assignments SET revealed_at = COALESCE(revealed_at, now()),
           published_at = CASE WHEN $2 THEN COALESCE(published_at, now()) ELSE published_at END
         WHERE id = $1`,
        [before.id, publishToGroup],
      );
      if (!before.revealed_at) {
        await this.outbox.notify(tx, before.recipient_id, {
          type: "SANTA_REVEALED",
          title: `Ваш Тайный Санта в группе «${group.name}» раскрылся`,
          link: `/groups/${groupId}/assignment`,
        });
      }
    });
  }

  /** Общая карта — только пары, где даритель отдельно согласился на публикацию. */
  async getReveals(groupId: string, userId: string): Promise<Page<RevealPair>> {
    const group = await this.requireGroup(this.db, groupId, userId);
    if (!isDrawnOrLater(group)) return { items: [], nextCursor: null };
    const rows = await this.db.query<{ giver_id: string; recipient_id: string }>(
      `SELECT giver_id, recipient_id FROM assignments WHERE group_id = $1 AND published_at IS NOT NULL ORDER BY published_at`,
      [groupId],
    );
    const profiles = await this.profiles.getPublicProfiles(rows.flatMap((r) => [r.giver_id, r.recipient_id]));
    const fallback = { name: "Удалённый участник", avatarPreset: "star" as const };
    return {
      items: rows.map((r) => ({
        giver: profiles.get(r.giver_id) ?? fallback,
        recipient: profiles.get(r.recipient_id) ?? fallback,
      })),
      nextCursor: null,
    };
  }

  /** Досрочное завершение: открывает добровольное раскрытие, но никого не раскрывает сам. */
  async complete(groupId: string, userId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const group = await this.requireGroup(tx, groupId, userId, true);
      if (group.organizerId !== userId) throw forbidden("Завершить обмен может организатор");
      if (group.state !== "DRAWN") throw conflict(ERROR_CODES.GROUP_NOT_DRAWN, "Обмен ещё не начался или уже завершён");
      await this.groups.markCompleted(tx, groupId, userId);
      for (const memberId of await this.groups.getMemberIds(tx, groupId)) {
        if (memberId === userId) continue;
        await this.outbox.notify(tx, memberId, {
          type: "GROUP_COMPLETED",
          title: `Обмен в группе «${group.name}» завершён`,
          body: "Теперь можно раскрыть, кому вы дарили, — если захотите.",
          link: `/groups/${groupId}`,
        });
      }
    });
  }

  // --- ExchangesPort: доступ к анонимным чатам -----------------------------------

  private async toAccess(db: Queryable, row: AssignmentRow, userId: string, handle: string): Promise<ChatAccess | null> {
    const side = row.giver_id === userId && row.giver_handle === handle ? "GIVER" : row.recipient_id === userId && row.recipient_handle === handle ? "RECIPIENT" : null;
    if (!side) return null;
    const group = await this.groups.getGroup(db, row.group_id);
    if (!group) return null;
    // Прекративший участие теряет доступ к своим чатам в этой группе.
    if (!(await this.groups.isActiveMember(db, group.id, userId))) return null;
    const counterpartId = side === "GIVER" ? row.recipient_id : row.giver_id;
    const recipientName =
      side === "GIVER" ? ((await this.profiles.getPublicProfiles([row.recipient_id], db)).get(row.recipient_id)?.name ?? null) : null;
    return {
      assignmentId: row.id,
      handle,
      side,
      groupId: group.id,
      groupName: group.name,
      groupState: group.state,
      counterpartId,
      recipientName,
      counterpartActive:
        (await this.users.getEmailTarget(counterpartId, db)) !== null && (await this.groups.isActiveMember(db, group.id, counterpartId)),
    };
  }

  async getChatAccess(db: Queryable, handle: string, userId: string): Promise<ChatAccess | null> {
    const row = await one<AssignmentRow>(
      db,
      `SELECT ${ASSIGNMENT_COLUMNS} FROM assignments
       WHERE (giver_handle = $1 AND giver_id = $2) OR (recipient_handle = $1 AND recipient_id = $2)`,
      [handle, userId],
    );
    return row ? this.toAccess(db, row, userId, handle) : null;
  }

  async listChatAccess(db: Queryable, userId: string): Promise<ChatAccess[]> {
    const rows = await db.query<AssignmentRow>(
      `SELECT ${ASSIGNMENT_COLUMNS} FROM assignments WHERE giver_id = $1 OR recipient_id = $1 ORDER BY created_at DESC`,
      [userId],
    );
    const result: ChatAccess[] = [];
    for (const row of rows) {
      if (row.giver_id === userId) {
        const access = await this.toAccess(db, row, userId, row.giver_handle);
        if (access) result.push(access);
      }
      if (row.recipient_id === userId) {
        const access = await this.toAccess(db, row, userId, row.recipient_handle);
        if (access) result.push(access);
      }
    }
    return result;
  }
}

/** «2 участника не отметили готовность, у 1 участника пустой вишлист». Без имён. */
export function warningText(notReady: number, emptyWishlists: number): string {
  const parts: string[] = [];
  if (notReady > 0) {
    parts.push(`${notReady} ${plural(notReady, ["участник не отметил", "участника не отметили", "участников не отметили"])} готовность`);
  }
  if (emptyWishlists > 0) {
    parts.push(`у ${emptyWishlists} ${plural(emptyWishlists, ["участника", "участников", "участников"])} пустой вишлист`);
  }
  return `${parts.join(", ")}. Запустить жеребьёвку всё равно?`.replace(/^./, (c) => c.toUpperCase());
}
