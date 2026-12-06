import { Injectable } from "@nestjs/common";
import { randomInt } from "node:crypto";
import type { ChatSide, InAppNotification, OutboxEvent } from "../../contracts/ports";
import { NotificationOutbox } from "../../contracts/ports";
import type { Queryable } from "../../shared/db";

// Первое письмо о сообщениях — не раньше чем через 2 минуты, дальше не чаще
// раза в 20 минут на получателя и чат (раздел 7 ТЗ).
export const DIGEST_FIRST_DELAY_SEC = 120;
export const DIGEST_WINDOW_SEC = 20 * 60;
// Случайный сдвиг отправки, чтобы время письма не совпадало с временем сообщения.
const DIGEST_JITTER_MAX_SEC = 90;

@Injectable()
export class OutboxService extends NotificationOutbox {
  async enqueue(tx: Queryable, event: OutboxEvent): Promise<void> {
    await tx.query(
      `INSERT INTO outbox (event_type, user_id, payload, dedupe_key, next_attempt_at)
       VALUES ($1, $2, $3, $4, COALESCE($5, now()))
       ON CONFLICT (dedupe_key) DO NOTHING`,
      [event.type, event.userId, JSON.stringify(event.payload ?? {}), event.dedupeKey ?? null, event.notBefore ?? null],
    );
  }

  async notify(tx: Queryable, userId: string, n: InAppNotification): Promise<void> {
    await tx.query(`INSERT INTO notifications (user_id, type, title, body, link) VALUES ($1, $2, $3, $4, $5)`, [
      userId,
      n.type,
      n.title,
      n.body ?? null,
      n.link ?? null,
    ]);
  }

  async scheduleChatDigest(tx: Queryable, target: { assignmentId: string; side: ChatSide; userId: string }): Promise<void> {
    const jitter = randomInt(DIGEST_JITTER_MAX_SEC + 1);
    // Уже ожидающий дайджест не сдвигаем: иначе поток сообщений откладывал бы письмо бесконечно.
    await tx.query(
      `INSERT INTO chat_digests (assignment_id, side, user_id, pending, due_at)
       VALUES ($1, $2, $3, true, now() + make_interval(secs => $4::int + $5::int))
       ON CONFLICT (assignment_id, side) DO UPDATE SET
         user_id = EXCLUDED.user_id,
         due_at = CASE WHEN chat_digests.pending THEN chat_digests.due_at
                  ELSE GREATEST(now() + make_interval(secs => $4::int),
                                COALESCE(chat_digests.last_sent_at + make_interval(secs => $6::int), now()))
                       + make_interval(secs => $5::int)
                  END,
         pending = true`,
      [target.assignmentId, target.side, target.userId, DIGEST_FIRST_DELAY_SEC, jitter, DIGEST_WINDOW_SEC],
    );
  }
}
