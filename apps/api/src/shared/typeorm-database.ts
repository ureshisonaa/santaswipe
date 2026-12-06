import type { DataSource, QueryRunner } from "typeorm";
import { Database, type Queryable } from "./db";

async function run<T>(runner: QueryRunner, sql: string, params?: readonly unknown[]): Promise<T[]> {
  // structured=true: для UPDATE/DELETE TypeORM иначе возвращает [rows, count].
  const result = await runner.query(sql, params ? [...params] : undefined, true);
  return result.records as T[];
}

export class TypeOrmDatabase extends Database {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  async query<T = Record<string, unknown>>(sql: string, params?: readonly unknown[]): Promise<T[]> {
    const runner = this.dataSource.createQueryRunner();
    try {
      return await run<T>(runner, sql, params);
    } finally {
      await runner.release();
    }
  }

  async transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T> {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();
    try {
      const result = await fn({ query: (sql, params) => run(runner, sql, params) });
      await runner.commitTransaction();
      return result;
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
  }

  async close(): Promise<void> {
    if (this.dataSource.isInitialized) await this.dataSource.destroy();
  }
}
