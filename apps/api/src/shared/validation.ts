import { ERROR_CODES } from "@santaswipe/contracts";
import type { z } from "zod";
import { AppError } from "./errors";

/** Разбор входа по Zod-схеме из contracts. Лишние поля отклоняются схемами (.strict()). */
export function parse<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;

  const fieldErrors: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.length ? issue.path.join(".") : "_";
    (fieldErrors[key] ??= []).push(issue.message);
  }
  throw new AppError(422, ERROR_CODES.VALIDATION_FAILED, "Проверьте заполненные поля", fieldErrors);
}
