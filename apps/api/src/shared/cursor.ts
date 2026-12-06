import { ERROR_CODES } from "@santaswipe/contracts";
import type { z } from "zod";
import { AppError } from "./errors";

/** Непрозрачный курсор: JSON в base64url. Клиент его не разбирает. */
export function encodeCursor(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

const invalidCursor = () =>
  new AppError(422, ERROR_CODES.VALIDATION_FAILED, "Неверный курсор", { cursor: ["Неверный курсор"] });

export function decodeCursor<S extends z.ZodType>(schema: S, raw: string | undefined): z.output<S> | null {
  if (!raw) return null;
  let decoded: unknown;
  try {
    decoded = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
  } catch {
    throw invalidCursor();
  }
  const result = schema.safeParse(decoded);
  if (!result.success) throw invalidCursor();
  return result.data;
}
