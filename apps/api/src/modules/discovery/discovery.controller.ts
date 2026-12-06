import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { discoveryGroupsQuerySchema, swipeSchema } from "@santaswipe/contracts";
import { CurrentUser } from "../../shared/auth.decorators";
import type { AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";
import { DiscoveryService } from "./discovery.service";

@Controller()
export class DiscoveryController {
  constructor(private readonly discovery: DiscoveryService) {}

  @Get("discovery/groups")
  groups(@CurrentUser() user: AuthUser, @Query() query: unknown) {
    // Сессия как зерно перемешивания: порядок стабилен в пределах выдачи.
    return this.discovery.listGroups(user.id, user.sessionId, parse(discoveryGroupsQuerySchema, query));
  }

  @Post("swipes")
  swipe(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    const input = parse(swipeSchema, body);
    return this.discovery.swipeGroup(user.id, input.targetGroupId, input.decision);
  }
}
