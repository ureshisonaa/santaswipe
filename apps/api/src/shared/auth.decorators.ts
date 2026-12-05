import { createParamDecorator, SetMetadata, type ExecutionContext } from "@nestjs/common";
import { unauthenticated } from "./errors";
import type { AppRequest, AuthUser } from "./request";

export const IS_PUBLIC = "isPublic";

/** Маршрут доступен без входа. По умолчанию все маршруты требуют сессию. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Текущий пользователь из сессии. Автор действия определяется только так. */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthUser => {
  const user = ctx.switchToHttp().getRequest<AppRequest>().user;
  if (!user) throw unauthenticated();
  return user;
});

export const RequestId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => ctx.switchToHttp().getRequest<AppRequest>().requestId,
);
