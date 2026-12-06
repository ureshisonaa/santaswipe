import { Body, Controller, Get, HttpCode, Param, Post, Query } from "@nestjs/common";
import { markReadSchema, messagesQuerySchema, sendMessageSchema } from "@santaswipe/contracts";
import { CurrentUser } from "../../shared/auth.decorators";
import type { AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";
import { GiftChatService } from "./gift-chat.service";

@Controller("gift-chats")
export class GiftChatController {
  constructor(private readonly chats: GiftChatService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.chats.list(user.id);
  }

  @Get(":handle/messages")
  messages(@CurrentUser() user: AuthUser, @Param("handle") handle: string, @Query() query: unknown) {
    const { cursor, limit } = parse(messagesQuerySchema, query);
    return this.chats.messages(handle, user.id, cursor, limit);
  }

  @Post(":handle/messages")
  send(@CurrentUser() user: AuthUser, @Param("handle") handle: string, @Body() body: unknown) {
    return this.chats.send(handle, user.id, parse(sendMessageSchema, body));
  }

  @Post(":handle/read")
  @HttpCode(204)
  async read(@CurrentUser() user: AuthUser, @Param("handle") handle: string, @Body() body: unknown) {
    await this.chats.markRead(handle, user.id, parse(markReadSchema, body).lastMessageId);
  }

  @Post(":handle/block")
  @HttpCode(204)
  async block(@CurrentUser() user: AuthUser, @Param("handle") handle: string) {
    await this.chats.block(handle, user.id);
  }
}
