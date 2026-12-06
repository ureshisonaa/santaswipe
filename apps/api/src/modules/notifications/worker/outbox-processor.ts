import { Injectable, Logger } from "@nestjs/common";
import { AppConfig } from "../../../bootstrap/config";
import { GroupsPort, UserDirectory } from "../../../contracts/ports";
import { Database } from "../../../shared/db";
import { EmailTransport, type EmailMessage } from "../email/email-transport";
import { drawEmail, drawFailedEmail, inviteEmail, reminderEmail, verificationEmail } from "../email/templates";

const MAX_ATTEMPTS = 5;
const LEASE_SECONDS = 120;

interface OutboxRow {
  id: string;
  event_type: string;
  user_id: string | null;
  payload: Record<string, unknown>;
  attempts: number;
}

/**
 * Разбор outbox. Задания забираются FOR UPDATE SKIP LOCKED с арендой: два
 * worker'а не возьмут одно задание, а упавший освободит его по истечении
 * аренды. До 5 попыток, затем FAILED.
 */
@Injectable()
export class OutboxProcessor {
  private readonly logger = new Logger("outbox");

  constructor(
    private readonly db: Database,
    private readonly config: AppConfig,
    private readonly users: UserDirectory,
    private readonly groups: GroupsPort,
    private readonly email: EmailTransport,
  ) {}

  async processBatch(limit = 20): Promise<number> {
    const rows = await this.db.query<OutboxRow>(
      `UPDATE outbox SET lease_until = now() + make_interval(secs => $2), attempts = attempts + 1
       WHERE id IN (
         SELECT id FROM outbox
         WHERE status = 'PENDING' AND next_attempt_at <= now() AND (lease_until IS NULL OR lease_until < now())
         ORDER BY id LIMIT $1
         FOR UPDATE SKIP LOCKED)
       RETURNING id, event_type, user_id, payload, attempts`,
      [limit, LEASE_SECONDS],
    );

    for (const row of rows) {
      try {
        await this.handle(row);
        // Токены подтверждения и приглашения больше не нужны — затираем payload.
        await this.db.query(
          `UPDATE outbox SET status = 'DONE', processed_at = now(), lease_until = NULL,
             payload = CASE WHEN event_type IN ('EMAIL_VERIFICATION', 'GROUP_INVITE') THEN '{}'::jsonb ELSE payload END
           WHERE id = $1`,
          [row.id],
        );
      } catch (error) {
        const message = error instanceof Error ? error.message.slice(0, 300) : "unknown";
        const failed = row.attempts >= MAX_ATTEMPTS;
        await this.db.query(
          `UPDATE outbox SET status = $2, last_error = $3, lease_until = NULL,
             next_attempt_at = now() + make_interval(mins => $4)
           WHERE id = $1`,
          [row.id, failed ? "FAILED" : "PENDING", message, row.attempts * row.attempts],
        );
        this.logger.warn(JSON.stringify({ outboxId: row.id, type: row.event_type, attempt: row.attempts, failed, error: message }));
      }
    }
    return rows.length;
  }

  private async handle(row: OutboxRow): Promise<void> {
    if (row.event_type === "GROUP_INVITE") return this.sendInvite(row);
    if (!row.user_id) return;
    const target = await this.users.getEmailTarget(row.user_id);
    if (!target) return; // аккаунт удалён — писать некому

    const origin = this.config.origin;
    let message: EmailMessage | null = null;

    switch (row.event_type) {
      case "EMAIL_VERIFICATION": {
        const token = row.payload.token;
        if (typeof token === "string" && !target.emailVerified)
          message = verificationEmail(target.email, origin, token);
        break;
      }
      case "DRAW_FAILED": {
        if (!target.emailVerified) break;
        const group = await this.groups.getGroup(this.db, String(row.payload.groupId ?? ""));
        if (group?.state === "OPEN")
          message = drawFailedEmail(target.email, origin, group, String(row.payload.reason ?? "ошибка"));
        break;
      }
      case "DRAW_COMPLETED":
      case "GIFT_REMINDER": {
        // События — только на подтверждённый адрес (раздел 7 ТЗ).
        if (!target.emailVerified) break;
        const groupId = String(row.payload.groupId ?? "");
        const group = await this.groups.getGroup(this.db, groupId);
        if (!group) break;
        if (row.event_type === "GIFT_REMINDER") {
          // После завершения или отмены напоминание уже не нужно.
          if (group.state !== "DRAWN") break;
          message = reminderEmail(target.email, origin, group);
        } else {
          message = drawEmail(target.email, origin, group);
        }
        break;
      }
      default:
        this.logger.warn(`Неизвестный тип события outbox: ${row.event_type}`);
    }

    if (message) await this.email.send(message, `outbox-${row.id}`);
  }

  /** Приглашение из импорта: адрес из списка организатора, аккаунта может ещё не быть. */
  private async sendInvite(row: OutboxRow): Promise<void> {
    const { email, token, groupId } = row.payload;
    if (typeof email !== "string" || typeof token !== "string" || typeof groupId !== "string") return;
    const group = await this.groups.getGroup(this.db, groupId);
    if (!group || (group.state !== "OPEN" && group.state !== "DRAFT")) return;
    await this.email.send(inviteEmail(email, this.config.origin, group.name, token), `outbox-${row.id}`);
  }
}
