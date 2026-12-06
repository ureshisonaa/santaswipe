import { Injectable, type CanActivate, type ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { IS_PUBLIC } from "../../shared/auth.decorators";
import { unauthenticated } from "../../shared/errors";
import { SESSION_COOKIE } from "../../shared/http.middleware";
import type { AppRequest } from "../../shared/request";
import { IdentityService } from "./identity.service";

/**
 * Глобальный guard: каждый маршрут требует сессию, кроме помеченных @Public().
 * На публичных маршрутах сессию всё равно читаем, если она есть.
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly identity: IdentityService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AppRequest>();
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
    if (token && token.length <= 128) {
      const user = await this.identity.authenticate(token);
      if (user) req.user = user;
    }

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (!isPublic && !req.user) throw unauthenticated();
    return true;
  }
}
