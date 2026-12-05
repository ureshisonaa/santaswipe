import type { MigrationInterface, QueryRunner } from "typeorm";

export class ExchangesInit1764900000400 implements MigrationInterface {
  name = "ExchangesInit1764900000400";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE exclusions (
        group_id     uuid NOT NULL,
        giver_id     uuid NOT NULL,
        recipient_id uuid NOT NULL,
        PRIMARY KEY (group_id, giver_id, recipient_id),
        CHECK (giver_id <> recipient_id)
      );

      -- Секретная таблица. Читается только точечно: «мой получатель» и
      -- «мой входящий чат». Списка всех пар нет ни в одном маршруте.
      CREATE TABLE assignments (
        id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        group_id         uuid NOT NULL,
        giver_id         uuid NOT NULL,
        recipient_id     uuid NOT NULL,
        -- Разные случайные handle сторон анонимного чата: по ним нельзя
        -- сопоставить дарителя и получателя.
        giver_handle     text NOT NULL UNIQUE,
        recipient_handle text NOT NULL UNIQUE,
        created_at       timestamptz NOT NULL DEFAULT now(),
        bought_at        timestamptz,
        received_at      timestamptz,
        revealed_at      timestamptz,
        published_at     timestamptz,
        UNIQUE (group_id, giver_id),
        UNIQUE (group_id, recipient_id),
        CHECK (giver_id <> recipient_id),
        CHECK (published_at IS NULL OR revealed_at IS NOT NULL)
      );
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE assignments; DROP TABLE exclusions;`);
  }
}
