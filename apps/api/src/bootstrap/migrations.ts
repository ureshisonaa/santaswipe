import { DarynSeed1796539200000 } from "../modules/demo/migrations/1796539200000-DarynSeed";
import { DiscoveryInit1764900000700 } from "../modules/discovery/migrations/1764900000700-DiscoveryInit";
import { ExchangesInit1764900000400 } from "../modules/exchanges/migrations/1764900000400-ExchangesInit";
import { GiftChatInit1764900000500 } from "../modules/gift-chat/migrations/1764900000500-GiftChatInit";
import { GroupsInit1764900000300 } from "../modules/groups/migrations/1764900000300-GroupsInit";
import { AutoDrawCorporate1796539100000 } from "../modules/groups/migrations/1796539100000-AutoDrawCorporate";
import { MemberWithdrawal1764900000310 } from "../modules/groups/migrations/1764900000310-MemberWithdrawal";
import { IdentityInit1764900000100 } from "../modules/identity/migrations/1764900000100-IdentityInit";
import { NotificationsInit1764900000600 } from "../modules/notifications/migrations/1764900000600-NotificationsInit";
import { ProfilesInit1764900000200 } from "../modules/profiles/migrations/1764900000200-ProfilesInit";
import { ProfileOnboarding1796539000000 } from "../modules/profiles/migrations/1796539000000-ProfileOnboarding";
import { CrossDomainForeignKeys1764900000900 } from "../shared/migrations/1764900000900-CrossDomainForeignKeys";
import { SharedInit1764900000000 } from "../shared/migrations/1764900000000-SharedInit";

/**
 * Все миграции по порядку. Каждый модуль хранит свои в своей папке; новая
 * миграция добавляется сюда. Применённые миграции не редактируются.
 */
export const MIGRATIONS = [
  SharedInit1764900000000,
  IdentityInit1764900000100,
  ProfilesInit1764900000200,
  GroupsInit1764900000300,
  ExchangesInit1764900000400,
  GiftChatInit1764900000500,
  NotificationsInit1764900000600,
  DiscoveryInit1764900000700,
  CrossDomainForeignKeys1764900000900,
  // Новые миграции — только в конец: порядок применённых не меняется.
  MemberWithdrawal1764900000310,
  ProfileOnboarding1796539000000,
  AutoDrawCorporate1796539100000,
  DarynSeed1796539200000,
];
