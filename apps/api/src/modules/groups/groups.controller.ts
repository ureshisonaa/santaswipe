import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Put, Query, Req } from "@nestjs/common";
import {
  cancelGroupSchema,
  withdrawSchema,
  createGroupSchema,
  importMembersSchema,
  joinByInviteSchema,
  pageQuerySchema,
  readySchema,
  updateGroupSchema,
  wishlistSchema,
} from "@santaswipe/contracts";
import { CurrentUser } from "../../shared/auth.decorators";
import { RateLimiter } from "../../shared/rate-limiter";
import type { AppRequest, AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";
import { GroupsService } from "./groups.service";
import { InvitesService } from "./invites.service";
import { JoinRequestsService } from "./join-requests.service";
import { WishlistService } from "./wishlist.service";

const uuid = new ParseUUIDPipe();

@Controller("groups")
export class GroupsController {
  constructor(
    private readonly groups: GroupsService,
    private readonly invites: InvitesService,
    private readonly wishlists: WishlistService,
    private readonly joinRequests: JoinRequestsService,
    private readonly limiter: RateLimiter,
  ) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: unknown) {
    const { limit } = parse(pageQuerySchema, query);
    return this.groups.listMine(user.id, limit);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    this.limiter.hit(`group-create:${user.id}`, 20, 60 * 60_000);
    return this.groups.create(user.id, parse(createGroupSchema, body));
  }

  // До маршрутов с :id, чтобы «join-by-invite» не принимался за id группы.
  @Post("join-by-invite")
  join(@CurrentUser() user: AuthUser, @Body() body: unknown, @Req() req: AppRequest) {
    // Код короткий — ограничиваем перебор и по пользователю, и по IP.
    this.limiter.hit(`invite-join:user:${user.id}`, 10, 10 * 60_000);
    this.limiter.hit(`invite-join:ip:${req.ip}`, 30, 10 * 60_000);
    return this.invites.join(user.id, parse(joinByInviteSchema, body));
  }

  @Get(":id")
  get(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    return this.groups.getDetails(id, user.id);
  }

  @Patch(":id")
  update(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    return this.groups.update(id, user.id, parse(updateGroupSchema, body));
  }

  @Post(":id/invites")
  invite(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    this.limiter.hit(`invite-create:${user.id}`, 20, 60 * 60_000);
    return this.invites.create(id, user.id);
  }

  /** Корпоративный режим: импорт списка адресов. */
  @Post(":id/import")
  importMembers(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    this.limiter.hit(`import:${user.id}`, 10, 60 * 60_000);
    return this.invites.importEmails(id, user.id, parse(importMembersSchema, body).emails);
  }

  @Get(":id/import")
  listImported(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    return this.invites.listImported(id, user.id);
  }

  @Get(":id/wishlist")
  getWishlist(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    return this.wishlists.get(id, user.id);
  }

  @Put(":id/wishlist")
  saveWishlist(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    return this.wishlists.save(id, user.id, parse(wishlistSchema, body));
  }

  @Post(":id/ready")
  @HttpCode(204)
  async ready(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    await this.groups.setReady(id, user.id, parse(readySchema, body).ready);
  }

  @Delete(":id/members/me")
  @HttpCode(204)
  async leave(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    await this.groups.leave(id, user.id);
  }

  /** После жеребьёвки: явное прекращение участия, без переподбора пар. */
  @Post(":id/withdraw")
  @HttpCode(204)
  async withdraw(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    parse(withdrawSchema, body ?? {});
    await this.groups.withdraw(id, user.id);
  }

  @Post(":id/cancel")
  @HttpCode(204)
  async cancel(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Body() body: unknown) {
    await this.groups.cancel(id, user.id, parse(cancelGroupSchema, body ?? {}).reason);
  }

  // --- P1a: заявки -----------------------------------------------------------

  @Get(":id/join-requests")
  listRequests(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string, @Query() query: unknown) {
    const { limit } = parse(pageQuerySchema, query);
    return this.joinRequests.listPending(id, user.id, limit);
  }

  @Post(":id/join-requests")
  requestJoin(@CurrentUser() user: AuthUser, @Param("id", uuid) id: string) {
    return this.joinRequests.request(id, user.id);
  }
}
