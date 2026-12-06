import type { MigrationInterface, QueryRunner } from "typeorm";

export class NotificationsInit1764900000600 implements MigrationInterface {
  name = "NotificationsInit1764900000600";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      -- Outbox пишется в одной транзакции с бизнес-действием; письма отправляет worker.
      CREATE TABLE outbox (
        id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        event_type      text NOT NULL,
        user_id         uuid,
        payload         jsonb NOT NULL DEFAULT '{}',
        -- Повтор события с тем же ключом не создаёт второе письмо (напоминания).
        dedupe_key      text UNIQUE,
        status          text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'DONE', 'FAILED')),
        attempts        integer NOT NULL DEFAULT 0,
        next_attempt_at timestamptz NOT NULL DEFAULT now(),
        lease_until     timestamptz,
        last_error      text,
        created_at      timestamptz NOT NULL DEFAULT now(),
        processed_at    timestamptz
      );
      CREATE INDEX outbox_due_idx ON outbox (status, next_attempt_at);

      CREATE TABLE notifications (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id    uuid NOT NULL,
        type       text NOT NULL,
        title      text NOT NULL,
        body       text,
        link       text CHECK (link IS NULL OR link LIKE '/%'),
        created_at timestamptz NOT NULL DEFAULT now(),
        read_at    timestamptz
      );
      CREATE INDEX notifications_user_idx ON notifications (user_id, created_at DESC);

      -- Окно дайджеста непрочитанных сообщений: не чаще раза в 20 минут на чат.
      CREATE TABLE chat_digests (
        assignment_id uuid NOT NULL,
        side          text NOT NULL CHECK (side IN ('GIVER', 'RECIPIENT')),
        user_id       uuid NOT NULL,
        pending       boolean NOT NULL DEFAULT false,
        due_at        timestamptz,
        last_sent_at  timestamptz,
        PRIMARY KEY (assignment_id, side)
      );
      CREATE INDEX chat_digests_due_idx ON chat_digests (pending, due_at);
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE chat_digests; DROP TABLE notifications; DROP TABLE outbox;`);
  }
}
