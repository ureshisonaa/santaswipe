import { ArgumentsHost, Catch, HttpException, Logger, type ExceptionFilter } from "@nestjs/common";
import { ERROR_CODES, type ApiErrorBody } from "@santaswipe/contracts";
import type { Response } from "express";
import { AppError } from "./errors";
import type { AppRequest } from "./request";

const STATUS_CODES: Record<number, string> = {
  400: ERROR_CODES.VALIDATION_FAILED,
  401: ERROR_CODES.UNAUTHENTICATED,
  403: ERROR_CODES.FORBIDDEN,
  404: ERROR_CODES.NOT_FOUND,
  413: ERROR_CODES.VALIDATION_FAILED,
  429: ERROR_CODES.RATE_LIMITED,
};

/**
 * Единый формат ошибки: { error: { code, message, fieldErrors?, requestId } }.
 * Непредвиденные ошибки не раскрывают деталей: только код INTERNAL и requestId,
 * по которому их можно найти в логе.
 */
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger("http");

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<AppRequest>();
    const res = ctx.getResponse<Response>();

    let status = 500;
    let body: ApiErrorBody["error"];

    if (exception instanceof AppError) {
      status = exception.status;
      body = { code: exception.code, message: exception.message, fieldErrors: exception.fieldErrors };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      body = {
        code: STATUS_CODES[status] ?? (status >= 500 ? ERROR_CODES.INTERNAL : ERROR_CODES.VALIDATION_FAILED),
        message: status === 404 ? "Не найдено" : "Неверный запрос",
      };
    } else {
      body = { code: ERROR_CODES.INTERNAL, message: "Внутренняя ошибка сервера" };
      // Стек только в лог; тело запроса не пишем — в нём могут быть пароли и сообщения.
      this.logger.error(
        JSON.stringify({ requestId: req.requestId, error: exception instanceof Error ? exception.stack : String(exception) }),
      );
    }

    res.locals.errorCode = body.code;
    res.status(status).json({ error: { ...body, requestId: req.requestId } } satisfies ApiErrorBody);
  }
}
