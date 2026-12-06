import { PGlite } from "@electric-sql/pglite";
import type { MigrationInterface, QueryRunner } from "typeorm";
import { MIGRATIONS } from "../bootstrap/migrations";
import { Database, type Queryable } from "../shared/db";

/**
 * Настоящий Postgres в WASM: те же миграции и тот же SQL, что в проде, без
 * Docker. В тестах база в памяти, в `pnpm dev:local` — в папке на диске.
 * Соединение одно, запросы идут по очереди: для разработки и тестов этого
 * хватает, гонки под нагрузкой здесь не проверить.
 */
export class PgliteDatabase extends Database {
  /** Миграции, применённые при открытии базы. */
  applied: string[] = [];

  private constructor(readonly pg: PGlite) {
    super();
  }

  /** dataDir не задан — база в памяти и исчезает после закрытия. */
  static async create(options: { dataDir?: string } = {}): Promise<PgliteDatabase> {
    const pg = new PGlite(options.dataDir);
    await pg.waitReady;
    const db = new PgliteDatabase(pg);
    db.applied = await db.migrate();
    return db;
  }

  /** Применяет только ещё не применённые миграции — как TypeORM в проде. */
  async migrate(): Promise<string[]> {
    await this.pg.exec(
      `CREATE TABLE IF NOT EXISTS typeorm_migrations (id serial PRIMARY KEY, timestamp bigint NOT NULL, name varchar NOT NULL)`,
    );
    const done = new Set((await this.query<{ name: string }>(`SELECT name FROM typeorm_migrations`)).map((r) => r.name));
    // Миграции вызывают только queryRunner.query, поэтому хватает тонкой обёртки.
    const runner = {
      query: async (sql: string, params?: unknown[]) => {
        if (params?.length) return (await this.pg.query(sql, params)).rows;
        await this.pg.exec(sql);
        return [];
      },
    } as unknown as QueryRunner;

    const applied: string[] = [];
    for (const Migration of MIGRATIONS) {
      const migration: MigrationInterface = new Migration();
      const name = migration.name ?? Migration.name;
      if (done.has(name)) continue;
      const timestamp = Number(/(\d{13})/.exec(name)?.[1] ?? Date.now());
      await this.pg.exec("BEGIN");
      try {
        await migration.up(runner);
        await this.pg.query(`INSERT INTO typeorm_migrations (timestamp, name) VALUES ($1, $2)`, [timestamp, name]);
        await this.pg.exec("COMMIT");
      } catch (error) {
        await this.pg.exec("ROLLBACK");
        throw error;
      }
      applied.push(name);
    }
    return applied;
  }

  async query<T = Record<string, unknown>>(sql: string, params?: readonly unknown[]): Promise<T[]> {
    return (await this.pg.query<T>(sql, params ? [...params] : [])).rows;
  }

  async transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T> {
    return this.pg.transaction(async (tx) =>
      fn({ query: async <R>(sql: string, params?: readonly unknown[]) => (await tx.query<R>(sql, params ? [...params] : [])).rows }),
    );
  }

  async close(): Promise<void> {
    if (!this.pg.closed) await this.pg.close();
  }
}
