import { createHash } from "node:crypto";
import { ERROR_CODES } from "@santaswipe/contracts";
import { one, type Queryable } from "./db";
import { AppError, conflict } from "./errors";

const KEY_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;

export function requireIdempotencyKey(raw: string | undefined): string {
  if (!raw || !KEY_PATTERN.test(raw)) {
    throw new AppError(422, ERROR_CODES.IDEMPOTENCY_KEY_REQUIRED, "Нужен заголовок Idempotency-Key");
  }
  return raw;
}

/**
 * Идемпотентное действие внутри транзакции вызывающего. Ключ сохраняется той
 * же транзакцией, что и результат: при откате повтор снова выполнится, а при
 * успехе вернёт сохранённый ответ. Параллельный запрос с тем же ключом ждёт
 * на уникальном индексе и после фиксации первого получает его ответ.
 */
export async function withIdempotency<T>(
  tx: Queryable,
  scope: { actorId: string; route: string; key: string; request: unknown },
  run: () => Promise<T>,
): Promise<T> {
  const requestHash = createHash("sha256").update(JSON.stringify(scope.request ?? null)).digest("hex");
  const inserted = await tx.query(
    `INSERT INTO idempotency_keys (actor_id, route, key, request_hash)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (actor_id, route, key) DO NOTHING
     RETURNING 1`,
    [scope.actorId, scope.route, scope.key, requestHash],
  );

  if (inserted.length === 0) {
    const stored = await one<{ request_hash: string; response: { value: T } | null }>(
      tx,
      `SELECT request_hash, response FROM idempotency_keys WHERE actor_id = $1 AND route = $2 AND key = $3`,
      [scope.actorId, scope.route, scope.key],
    );
    if (!stored || stored.request_hash !== requestHash || !stored.response) {
      throw conflict(ERROR_CODES.IDEMPOTENCY_CONFLICT, "Запрос с этим ключом уже отправлялся с другими данными");
    }
    return stored.response.value;
  }

  const value = await run();
  await tx.query(
    `UPDATE idempotency_keys SET response = $4 WHERE actor_id = $1 AND route = $2 AND key = $3`,
    [scope.actorId, scope.route, scope.key, JSON.stringify({ value: value ?? null })],
  );
  return value;
}
