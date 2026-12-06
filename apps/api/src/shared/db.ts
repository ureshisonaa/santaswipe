/**
 * Минимальный доступ к Postgres: параметризованный SQL и транзакции.
 *
 * Бизнес-код пишет запросы явно ($1, $2 …), а не через автосериализацию
 * сущностей: так в ответ не попадёт поле, о котором автор не подумал
 * (раздел 11 ТЗ — секретные назначения не сериализуются автоматически).
 * В проде реализация поверх TypeORM DataSource, в тестах — поверх PGlite.
 */
export interface Queryable {
  query<T = Record<string, unknown>>(sql: string, params?: readonly unknown[]): Promise<T[]>;
}

export abstract class Database implements Queryable {
  abstract query<T = Record<string, unknown>>(sql: string, params?: readonly unknown[]): Promise<T[]>;
  abstract transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>;
  abstract close(): Promise<void>;
}

/** Первая строка результата или null. */
export async function one<T>(db: Queryable, sql: string, params?: readonly unknown[]): Promise<T | null> {
  const rows = await db.query<T>(sql, params);
  return rows[0] ?? null;
}

export function iso(value: Date | string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  return (value instanceof Date ? value : new Date(value)).toISOString();
}

export function isoRequired(value: Date | string): string {
  return (value instanceof Date ? value : new Date(value)).toISOString();
}

/** Код нарушения уникальности Postgres. */
export const UNIQUE_VIOLATION = "23505";

export function pgErrorCode(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === "string" ? code : null;
  }
  return null;
}
