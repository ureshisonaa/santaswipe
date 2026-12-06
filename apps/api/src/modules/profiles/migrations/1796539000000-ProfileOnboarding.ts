import type { MigrationInterface, QueryRunner } from "typeorm";

export class ProfileOnboarding1796539000000 implements MigrationInterface {
  name = "ProfileOnboarding1796539000000";
  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE profiles ADD COLUMN onboarding_answers jsonb NOT NULL DEFAULT '{}', ADD COLUMN onboarding_completed_at timestamptz`);
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE profiles DROP COLUMN onboarding_completed_at, DROP COLUMN onboarding_answers`);
  }
}
