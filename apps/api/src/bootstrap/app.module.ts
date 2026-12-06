import { Module, type DynamicModule } from "@nestjs/common";
import { AccountModule } from "../modules/identity/account.module";
import { DemoModule } from "../modules/demo/demo.module";
import { DiscoveryModule } from "../modules/discovery/discovery.module";
import { ExchangesModule } from "../modules/exchanges/exchanges.module";
import { GiftChatModule } from "../modules/gift-chat/gift-chat.module";
import { GroupsModule } from "../modules/groups/groups.module";
import { IdentityModule } from "../modules/identity/identity.module";
import { NotificationsModule } from "../modules/notifications/notifications.module";
import { OutboxModule } from "../modules/notifications/outbox.module";
import { ProfilesModule } from "../modules/profiles/profiles.module";
import { CoreModule } from "../shared/core.module";
import type { Database } from "../shared/db";
import type { AppConfig } from "./config";
import { HealthController } from "./health.controller";

export const DOMAIN_MODULES = [
  OutboxModule,
  IdentityModule,
  ProfilesModule,
  GroupsModule,
  ExchangesModule,
  GiftChatModule,
  NotificationsModule,
  DiscoveryModule,
  AccountModule,
  DemoModule,
];

@Module({})
export class AppModule {
  static create(options: { config: AppConfig; database: Database }): DynamicModule {
    return {
      module: AppModule,
      imports: [CoreModule.forRoot(options), ...DOMAIN_MODULES],
      controllers: [HealthController],
    };
  }
}
