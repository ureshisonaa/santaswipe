import { Injectable, Logger } from "@nestjs/common";
import { AppConfig } from "../../../bootstrap/config";
import { ChatDigestState, UserDirectory, type ChatSide } from "../../../contracts/ports";
import { Database } from "../../../shared/db";
import { EmailTransport } from "../email/email-transport";
import { digestEmail } from "../email/templates";

/**
 * Дайджест непрочитанных сообщений. Перед отправкой проверяем курсор
 * чтения, блокировку канала и чтение за последнюю минуту. Письмо без имени
 * отправителя, текста и времени.
 */
@Injectable()
export class DigestProcessor {
  private readonly logger = new Logger("digest");

  constructor(
    private readonly db: Database,
    private readonly config: AppConfig,
    private readonly users: UserDirectory,
    private readonly chats: ChatDigestState,
    private readonly email: EmailTransport,
  ) {}

  async processDue(limit = 50): Promise<number> {
    return this.db.transaction(async (tx) => {
      const due = await tx.query<{ assignment_id: string; side: ChatSide; user_id: string }>(
        `SELECT assignment_id, side, user_id FROM chat_digests
         WHERE pending AND due_at <= now()
         ORDER BY due_at LIMIT $1
         FOR UPDATE SKIP LOCKED`,
        [limit],
      );
      let sent = 0;
      for (const digest of due) {
        const key = [digest.assignment_id, digest.side];
        const state = await this.chats.unreadForDigest(tx, digest.assignment_id, digest.side);
        if (state.blocked || state.unread === 0) {
          await tx.query(`UPDATE chat_digests SET pending = false WHERE assignment_id = $1 AND side = $2`, key);
          continue;
        }
        if (state.readRecently) {
          // Человек сейчас в чате — подождём, вдруг дочитает сам.
          await tx.query(`UPDATE chat_digests SET due_at = now() + interval '2 minutes' WHERE assignment_id = $1 AND side = $2`, key);
          continue;
        }
        const target = await this.users.getEmailTarget(digest.user_id, tx);
        if (!target?.emailVerified) {
          await tx.query(`UPDATE chat_digests SET pending = false WHERE assignment_id = $1 AND side = $2`, key);
          continue;
        }
        try {
          await this.email.send(
            digestEmail(target.email, this.config.origin),
            `digest-${digest.assignment_id}-${digest.side}-${Math.floor(Date.now() / 60_000)}`,
          );
          await tx.query(
            `UPDATE chat_digests SET pending = false, last_sent_at = now() WHERE assignment_id = $1 AND side = $2`,
            key,
          );
          sent++;
        } catch (error) {
          this.logger.warn(`Дайджест не отправлен: ${error instanceof Error ? error.message : "unknown"}`);
          await tx.query(`UPDATE chat_digests SET due_at = now() + interval '5 minutes' WHERE assignment_id = $1 AND side = $2`, key);
        }
      }
      return sent;
    });
  }
}
