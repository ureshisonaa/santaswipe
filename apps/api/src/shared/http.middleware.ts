import { randomUUID } from "node:crypto";
import { Logger } from "@nestjs/common";
import { ERROR_CODES } from "@santaswipe/contracts";
import type { NextFunction, Response } from "express";
import type { AppConfig } from "../bootstrap/config";
import { randomToken, safeEqual } from "./crypto";
import type { AppRequest } from "./request";

export const SESSION_COOKIE = "ss_session";
export const CSRF_COOKIE = "csrf_token";
export const CSRF_HEADER = "x-csrf-token";

const logger = new Logger("http");
const REQUEST_ID = /^[A-Za-z0-9-]{8,64}$/;

/**
 * requestId и строка лога на каждый запрос: метод, шаблон маршрута, статус,
 * код ошибки, время. Шаблон, а не URL: в пути бывают handle чата и токены.
 */
export function requestContext(req: AppRequest, res: Response, next: NextFunction) {
  const incoming = req.header("x-request-id");
  req.requestId = incoming && REQUEST_ID.test(incoming) ? incoming : randomUUID();
  res.setHeader("x-request-id", req.requestId);

  const started = process.hrtime.bigint();
  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    const route = (req.route as { path?: string } | undefined)?.path ?? "unmatched";
    logger.log(
      JSON.stringify({
        requestId: req.requestId,
        method: req.method,
        route,
        status: res.statusCode,
        code: res.locals.errorCode ?? null,
        ms: Math.round(ms),
      }),
    );
  });
  next();
}

function csrfFailure(req: AppRequest, res: Response) {
  res.locals.errorCode = ERROR_CODES.CSRF_FAILED;
  res.status(403).json({
    error: { code: ERROR_CODES.CSRF_FAILED, message: "Запрос отклонён. Обновите страницу.", requestId: req.requestId },
  });
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Защита изменяющих запросов (раздел 17 ТЗ):
 * 1. Origin (или Referer) обязан совпадать с APP_ORIGIN — браузер всегда
 *    шлёт Origin в POST/PUT/PATCH/DELETE из fetch.
 * 2. Double-submit: cookie csrf_token (не HttpOnly) и заголовок x-csrf-token
 *    должны совпасть. Cookie ставим на любом ответе, если её ещё нет.
 * Вместе с SameSite=Lax у cookie сессии этого достаточно без серверного хранилища.
 */
export function csrfProtection(config: AppConfig) {
  return (req: AppRequest, res: Response, next: NextFunction) => {
    const existing = req.cookies?.[CSRF_COOKIE] as string | undefined;
    if (!existing) {
      res.cookie(CSRF_COOKIE, randomToken(24), {
        httpOnly: false,
        sameSite: "lax",
        secure: config.cookieSecure,
        path: "/",
      });
    }

    if (SAFE_METHODS.has(req.method)) return next();

    const origin = req.header("origin") ?? refererOrigin(req.header("referer"));
    if (origin !== config.origin) return csrfFailure(req, res);

    // Первый запрос с нового устройства (например, регистрация сразу после
    // открытия страницы) может прийти раньше, чем браузер получил cookie.
    // Тогда остаётся проверка Origin; как только cookie есть — нужен и заголовок.
    if (existing) {
      const header = req.header(CSRF_HEADER);
      if (!header || !safeEqual(header, existing)) return csrfFailure(req, res);
    }
    next();
  };
}

function refererOrigin(referer: string | undefined): string | undefined {
  if (!referer) return undefined;
  try {
    return new URL(referer).origin;
  } catch {
    return undefined;
  }
}
