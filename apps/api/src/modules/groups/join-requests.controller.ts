import { Body, Controller, HttpCode, Param, ParseUUIDPipe, Post } from "@nestjs/common";
import { joinRequestDecisionSchema } from "@santaswipe/contracts";
import { CurrentUser } from "../../shared/auth.decorators";
import type { AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";
import { JoinRequestsService } from "./join-requests.service";

const uuid = new ParseUUIDPipe();

@Controller("groups/:id/join-requests")
export class JoinRequestsController {
  constructor(private readonly joinRequests: JoinRequestsService) {}

  @Post(":requestId/decision")
  @HttpCode(204)
  async decide(
    @CurrentUser() user: AuthUser,
    @Param("id", uuid) id: string,
    @Param("requestId", uuid) requestId: string,
    @Body() body: unknown,
  ) {
    await this.joinRequests.decide(id, user.id, requestId, parse(joinRequestDecisionSchema, body).decision);
  }
}
