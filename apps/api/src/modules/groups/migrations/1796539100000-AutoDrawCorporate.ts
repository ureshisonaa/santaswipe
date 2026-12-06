import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Автожеребьёвка, корпоративный режим и импорт участников.
 * У существующих групп автожеребьёвка выключена: включение задним числом
 * провело бы жеребьёвку в группах, где дата уже прошла.
 */
export class AutoDrawCorporate1796539100000 implements MigrationInterface {
  name = "AutoDrawCorporate1796539100000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE groups
        ADD COLUMN auto_draw boolean NOT NULL DEFAULT false,
        ADD COLUMN draw_failed_at timestamptz,
        ADD COLUMN corporate boolean NOT NULL DEFAULT false,
        ADD COLUMN is_demo boolean NOT NULL DEFAULT false,
        ADD CONSTRAINT groups_corporate_private CHECK (NOT corporate OR visibility = 'PRIVATE');
      CREATE INDEX groups_auto_draw_idx ON groups (draw_at) WHERE state = 'OPEN' AND auto_draw AND draw_failed_at IS NULL;

      -- Личное приглашение из импорта: адрес нужен, чтобы показать организатору, кто вступил.
      ALTER TABLE group_invites ADD COLUMN invited_email text;
      CREATE INDEX group_invites_email_idx ON group_invites (group_id, invited_email) WHERE invited_email IS NOT NULL;

      -- Боты демо-сценариев: без пароля, не входят и не получают писем.
      ALTER TABLE users ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE users DROP COLUMN is_demo;
      ALTER TABLE group_invites DROP COLUMN invited_email;
      ALTER TABLE groups DROP CONSTRAINT groups_corporate_private,
        DROP COLUMN auto_draw, DROP COLUMN draw_failed_at, DROP COLUMN corporate, DROP COLUMN is_demo;
    `);
  }
}
