import { Module } from "@nestjs/common";
import { ACCOUNT_DELETION_PARTICIPANTS } from "../../contracts/ports";
import { DiscoveryModule } from "../discovery/discovery.module";
import { DiscoveryService } from "../discovery/discovery.service";
import { GroupsModule } from "../groups/groups.module";
import { GroupsService } from "../groups/groups.service";
import { NotificationsCleanup } from "../notifications/notifications-cleanup";
import { NotificationsModule } from "../notifications/notifications.module";
import { ProfilesModule } from "../profiles/profiles.module";
import { ProfilesService } from "../profiles/profiles.service";
import { AccountController } from "./account.controller";
import { AccountService } from "./account.service";
import { IdentityModule } from "./identity.module";
import { IdentityService } from "./identity.service";

/**
 * Собирает /me и удаление аккаунта. Отдельный модуль верхнего уровня:
 * Identity остаётся базовым и не импортирует предметные модули, а
 * участники удаления подключаются здесь (AccountLifecyclePort из ТЗ).
 */
@Module({
  imports: [IdentityModule, ProfilesModule, GroupsModule, DiscoveryModule, NotificationsModule],
  controllers: [AccountController],
  providers: [
    AccountService,
    {
      provide: ACCOUNT_DELETION_PARTICIPANTS,
      // Порядок важен: сначала группы (передача роли организатора ещё видит
      // остальных активными), в конце identity отзывает доступ.
      useFactory: (g: GroupsService, d: DiscoveryService, n: NotificationsCleanup, p: ProfilesService, i: IdentityService) => [
        g,
        d,
        n,
        p,
        i,
      ],
      inject: [GroupsService, DiscoveryService, NotificationsCleanup, ProfilesService, IdentityService],
    },
  ],
})
export class AccountModule {}
