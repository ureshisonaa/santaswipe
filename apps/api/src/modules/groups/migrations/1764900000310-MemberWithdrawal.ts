import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Прекращение участия после жеребьёвки. Строка членства остаётся, чтобы
 * назначения и история не ломались; доступ определяется withdrawn_at IS NULL.
 */
export class MemberWithdrawal1764900000310 implements MigrationInterface {
  name = "MemberWithdrawal1764900000310";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE group_members ADD COLUMN withdrawn_at timestamptz`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE group_members DROP COLUMN withdrawn_at`);
  }
}
