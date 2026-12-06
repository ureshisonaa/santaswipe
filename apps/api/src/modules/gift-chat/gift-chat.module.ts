import { Module } from "@nestjs/common";
import { ChatDigestState } from "../../contracts/ports";
import { ExchangesModule } from "../exchanges/exchanges.module";
import { GiftChatController } from "./gift-chat.controller";
import { GiftChatService } from "./gift-chat.service";

@Module({
  imports: [ExchangesModule],
  controllers: [GiftChatController],
  providers: [GiftChatService, { provide: ChatDigestState, useExisting: GiftChatService }],
  exports: [ChatDigestState],
})
export class GiftChatModule {}
