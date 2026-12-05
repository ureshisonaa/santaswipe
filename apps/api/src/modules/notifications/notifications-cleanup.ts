import { Injectable } from "@nestjs/common";
import type { AccountDeletionParticipant } from "../../contracts/ports";
import type { Queryable } from "../../shared/db";

@Injectable()
export class NotificationsCleanup implements AccountDeletionParticipant {
  /** Центр уведомлений и окна дайджестов удалённого пользователя больше не нужны. */
  async onAccountDeleted(tx: Queryable, userId: string): Promise<void> {
    await tx.query(`DELETE FROM notifications WHERE user_id = $1`, [userId]);
    await tx.query(`DELETE FROM chat_digests WHERE user_id = $1`, [userId]);
    await tx.query(
      `UPDATE outbox SET status = 'DONE', processed_at = now(), payload = '{}'::jsonb WHERE user_id = $1 AND status = 'PENDING'`,
      [userId],
    );
  }
}
