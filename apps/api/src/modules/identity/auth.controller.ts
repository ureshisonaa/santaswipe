import { Body, Controller, HttpCode, Post, Req, Res } from "@nestjs/common";
import { loginSchema, registerSchema, verifyEmailSchema } from "@santaswipe/contracts";
import type { Response } from "express";
import { AppConfig } from "../../bootstrap/config";
import { CurrentUser, Public } from "../../shared/auth.decorators";
import { SESSION_COOKIE } from "../../shared/http.middleware";
import { RateLimiter } from "../../shared/rate-limiter";
import type { AppRequest, AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";
import { IdentityService, normalizeEmail, type NewSession } from "./identity.service";

const MINUTE = 60_000;

@Controller("auth")
export class AuthController {
  constructor(
    private readonly identity: IdentityService,
    private readonly limiter: RateLimiter,
    private readonly config: AppConfig,
  ) {}

  private setSessionCookie(res: Response, session: NewSession) {
    res.cookie(SESSION_COOKIE, session.token, {
      httpOnly: true,
      secure: this.config.cookieSecure,
      sameSite: "lax",
      path: "/",
      expires: session.expiresAt,
    });
  }

  @Public()
  @Post("register")
  @HttpCode(204)
  async register(@Body() body: unknown, @Req() req: AppRequest, @Res({ passthrough: true }) res: Response) {
    this.limiter.hit(`register:${req.ip}`, 20, 60 * MINUTE);
    const input = parse(registerSchema, body);
    const { session } = await this.identity.register(input);
    this.setSessionCookie(res, session);
  }

  @Public()
  @Post("login")
  @HttpCode(204)
  async login(@Body() body: unknown, @Req() req: AppRequest, @Res({ passthrough: true }) res: Response) {
    const input = parse(loginSchema, body);
    // Два ключа: подбор пароля к одному адресу и перебор адресов с одного IP.
    this.limiter.hit(`login:email:${normalizeEmail(input.email)}`, 10, 15 * MINUTE);
    this.limiter.hit(`login:ip:${req.ip}`, 50, 15 * MINUTE);
    const { session } = await this.identity.login(input);
    this.setSessionCookie(res, session);
  }

  @Post("logout")
  @HttpCode(204)
  async logout(@CurrentUser() user: AuthUser, @Res({ passthrough: true }) res: Response) {
    await this.identity.logout(user.sessionId);
    res.clearCookie(SESSION_COOKIE, { path: "/" });
  }

  @Post("email/request-verification")
  @HttpCode(204)
  async requestVerification(@CurrentUser() user: AuthUser) {
    this.limiter.hit(`verify-request:${user.id}`, 3, 60 * MINUTE);
    await this.identity.requestVerification(user.id);
  }

  @Public()
  @Post("email/verify")
  @HttpCode(204)
  async verify(@Body() body: unknown, @Req() req: AppRequest) {
    this.limiter.hit(`verify:${req.ip}`, 30, 15 * MINUTE);
    const { token } = parse(verifyEmailSchema, body);
    await this.identity.verifyEmail(token);
  }
}
