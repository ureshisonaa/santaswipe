import { Controller, Get } from "@nestjs/common";
import { Public } from "../shared/auth.decorators";
import { Database } from "../shared/db";

@Controller("health")
export class HealthController {
  constructor(private readonly db: Database) {}

  /** Для Caddy и мониторинга: API жив и видит БД. */
  @Public()
  @Get()
  async check() {
    await this.db.query(`SELECT 1`);
    return { status: "ok" };
  }
}
