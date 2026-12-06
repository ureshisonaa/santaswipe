import type { MigrationInterface, QueryRunner } from "typeorm";

export class IdentityInit1764900000100 implements MigrationInterface {
  name = "IdentityInit1764900000100";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE users (
        id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        -- Нормализованный адрес: trim + lower. Один аккаунт на адрес.
        email             text NOT NULL,
        -- NULL после удаления аккаунта.
        password_hash     text,
        email_verified_at timestamptz,
        status            text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DELETED')),
        created_at        timestamptz NOT NULL DEFAULT now(),
        deleted_at        timestamptz
      );
      CREATE UNIQUE INDEX users_email_key ON users (email);

      CREATE TABLE sessions (
        id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id      uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        -- HMAC-SHA256 токена; сам токен есть только в cookie.
        token_hash   text NOT NULL UNIQUE,
        created_at   timestamptz NOT NULL DEFAULT now(),
        expires_at   timestamptz NOT NULL,
        revoked_at   timestamptz
      );
      CREATE INDEX sessions_user_idx ON sessions (user_id);

      CREATE TABLE email_verification_tokens (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        token_hash text NOT NULL UNIQUE,
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL,
        used_at    timestamptz
      );
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE email_verification_tokens; DROP TABLE sessions; DROP TABLE users;`);
  }
}
