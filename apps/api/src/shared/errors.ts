import { ERROR_CODES, type ErrorCode } from "@santaswipe/contracts";

/**
 * Ожидаемая ошибка предметной области. Текст message показывается человеку,
 * поэтому пишем по-русски и без внутренних деталей: никаких пар, id чужих
 * назначений и частичных решений жеребьёвки.
 */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (message = "Не найдено") => new AppError(404, ERROR_CODES.NOT_FOUND, message);
export const forbidden = (message = "Нет доступа") => new AppError(403, ERROR_CODES.FORBIDDEN, message);
export const unauthenticated = () => new AppError(401, ERROR_CODES.UNAUTHENTICATED, "Нужно войти");
export const conflict = (code: ErrorCode, message: string) => new AppError(409, code, message);
export const unprocessable = (code: ErrorCode, message: string, fieldErrors?: Record<string, string[]>) =>
  new AppError(422, code, message, fieldErrors);
export const rateLimited = () => new AppError(429, ERROR_CODES.RATE_LIMITED, "Слишком часто. Подождите немного.");
