import type { MigrationInterface, QueryRunner } from "typeorm";

export class GiftChatInit1764900000500 implements MigrationInterface {
  name = "GiftChatInit1764900000500";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      -- Состояние сторон канала. Отметки чтения и блокировки у сторон
      -- независимы и не связаны с социальными блокировками по userId.
      CREATE TABLE gift_threads (
        assignment_id        uuid PRIMARY KEY,
        giver_blocked_at     timestamptz,
        recipient_blocked_at timestamptz,
        giver_read_until     timestamptz,
        recipient_read_until timestamptz,
        giver_read_action_at     timestamptz,
        recipient_read_action_at timestamptz
      );

      CREATE TABLE gift_messages (
        id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        assignment_id     uuid NOT NULL,
        -- Внутренний автор — сторона, а не userId: в выдаче его нет вовсе.
        author_side       text NOT NULL CHECK (author_side IN ('GIVER', 'RECIPIENT')),
        client_message_id text NOT NULL,
        body              text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
        created_at        timestamptz NOT NULL DEFAULT clock_timestamp(),
        UNIQUE (assignment_id, author_side, client_message_id)
      );
      CREATE INDEX gift_messages_thread_idx ON gift_messages (assignment_id, created_at DESC, id DESC);
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE gift_messages; DROP TABLE gift_threads;`);
  }
}
