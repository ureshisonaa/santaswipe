/** Идентификатор для clientMessageId и Idempotency-Key. */
export function newClientId(): string {
  return crypto.randomUUID();
}
