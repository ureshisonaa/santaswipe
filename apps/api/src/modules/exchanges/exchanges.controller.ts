import { Body, Controller, Get, Headers, HttpCode, Param, ParseUUIDPipe, Post, Put } from "@nestjs/common";
import { completeGroupSchema, drawSchema, exclusionsSchema, revealSchema } from "@santaswipe/contracts";
import { CurrentUser } from "../../shared/auth.decorators";
import { requireIdempotencyKey } from "../../shared/idempotency";
import type { AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";
import { ExchangesService } from "./exchanges.service";

const uuid = new ParseUUIDPipe();

@Controller("groups/:id")
export class ExchangesController {
  constructor(private readonly exchanges: ExchangesService) {}

  @Get("exclusions")
  getExclusions(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    return this.exchanges.getExclusions(id, user.id);
  }

  @Put("exclusions")
  saveExclusions(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    return this.exchanges.saveExclusions(id, user.id, parse(exclusionsSchema, body).items);
  }

  @Post("draw")
  @HttpCode(204)
  async draw(
    @CurrentUser() user: AuthUser,
    @Param("id", uuid) id: string,
    @Body() body: unknown,
    @Headers("idempotency-key") key: string | undefined,
  ) {
    const { confirmWarnings } = parse(drawSchema, body ?? {});
    await this.exchanges.draw(id, user.id, confirmWarnings, requireIdempotencyKey(key));
  }

  @Post("complete")
  @HttpCode(204)
  async complete(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    parse(completeGroupSchema, body);
    await this.exchanges.complete(id, user.id);
  }

  @Get("my-assignment")
  myAssignment(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    return this.exchanges.getMyAssignment(id, user.id);
  }

  @Get("progress")
  progress(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    return this.exchanges.getProgress(id, user.id);
  }

  @Post("gift/bought")
  @HttpCode(204)
  async bought(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    await this.exchanges.markGift(id, user.id, "bought");
  }

  @Post("gift/received")
  @HttpCode(204)
  async received(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    await this.exchanges.markGift(id, user.id, "received");
  }

  @Post("reveal")
  @HttpCode(204)
  async reveal(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    await this.exchanges.reveal(id, user.id, parse(revealSchema, body ?? {}).publishToGroup);
  }

  @Get("reveals")
  reveals(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    return this.exchanges.getReveals(id, user.id);
  }
}
