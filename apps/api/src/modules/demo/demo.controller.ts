import { Body, Controller, Post } from "@nestjs/common";
import { demoScenarioSchema } from "@santaswipe/contracts";
import { CurrentUser } from "../../shared/auth.decorators";
import { RateLimiter } from "../../shared/rate-limiter";
import type { AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";
import { DemoService } from "./demo.service";

@Controller("demo")
export class DemoController {
  constructor(
    private readonly demo: DemoService,
    private readonly limiter: RateLimiter,
  ) {}

  @Post("scenarios")
  create(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    // Корпоративный сценарий создаёт 59 ботов — ограничиваем частоту.
    this.limiter.hit(`demo:${user.id}`, 15, 60 * 60_000);
    return this.demo.create(user.id, parse(demoScenarioSchema, body).scenario);
  }
}
