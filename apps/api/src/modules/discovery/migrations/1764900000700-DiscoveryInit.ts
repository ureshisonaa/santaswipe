import type { MigrationInterface, QueryRunner } from "typeorm";

export class DiscoveryInit1764900000700 implements MigrationInterface {
  name = "DiscoveryInit1764900000700";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE swipes (
        id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        actor_id        uuid NOT NULL,
        target_user_id  uuid,
        target_group_id uuid,
        decision        text NOT NULL CHECK (decision IN ('LIKE', 'SKIP')),
        created_at      timestamptz NOT NULL DEFAULT now(),
        CHECK (num_nonnulls(target_user_id, target_group_id) = 1),
        UNIQUE (actor_id, target_user_id),
        UNIQUE (actor_id, target_group_id)
      );
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE swipes;`);
  }
}
