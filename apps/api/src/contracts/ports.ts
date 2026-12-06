/**
 * Внутренние порты между модулями (раздел 10 ТЗ). Модуль не читает чужие
 * таблицы и не импортирует чужие сервисы напрямую — только эти абстракции.
 * Абстрактные классы, а не интерфейсы, чтобы служить токенами Nest DI.
 */
import type { DictionaryItem, GroupState, PublicProfile, Questionnaire, Wishlist } from "@santaswipe/contracts";
import type { Queryable } from "../shared/db";

export interface EmailTarget {
  email: string;
  emailVerified: boolean;
}

/** Identity: минимальное чтение пользователей. */
export abstract class UserDirectory {
  /** Адрес активного пользователя; null для удалённых. */
  abstract getEmailTarget(userId: string, db?: Queryable): Promise<EmailTarget | null>;
}

/** Profiles: публичные имя и аватар, анкета. Email здесь не бывает. */
export abstract class ProfileDirectory {
  abstract createProfile(tx: Queryable, userId: string, name: string): Promise<void>;
  abstract getPublicProfiles(userIds: readonly string[], db?: Queryable): Promise<Map<string, PublicProfile>>;
  abstract getQuestionnaire(userId: string, db?: Queryable): Promise<Questionnaire>;
  abstract getInterests(userIds: readonly string[], db?: Queryable): Promise<Map<string, DictionaryItem[]>>;
}

export interface GroupRecord {
  id: string;
  organizerId: string;
  name: string;
  state: GroupState;
  drawAt: Date;
  giftAt: Date;
  timezone: string;
  visibility: "PRIVATE" | "OPEN";
  capacity: number | null;
  corporate: boolean;
}

export interface Readiness {
  memberCount: number;
  notReady: number;
  emptyWishlists: number;
}

/** Groups: то, что нужно жеребьёвке, чатам и ленте. */
export abstract class GroupsPort {
  /** Блокировка группы FOR UPDATE. Её же берут вступление, выход и запреты. */
  abstract lockGroup(tx: Queryable, groupId: string): Promise<GroupRecord | null>;
  abstract getGroup(db: Queryable, groupId: string): Promise<GroupRecord | null>;
  /** 404, если пользователь не участник: чужая группа неотличима от несуществующей. */
  abstract assertMember(db: Queryable, groupId: string, userId: string): Promise<GroupRecord>;
  /** Только действующие участники: прекратившие участие сюда не входят. */
  abstract getMemberIds(db: Queryable, groupId: string): Promise<string[]>;
  abstract isActiveMember(db: Queryable, groupId: string, userId: string): Promise<boolean>;
  /** Слушатель прекращения участия после жеребьёвки; вызывается в той же транзакции. */
  abstract onWithdrawn(listener: (tx: Queryable, groupId: string, userId: string, groupName: string) => Promise<void>): void;
  abstract getReadiness(db: Queryable, groupId: string): Promise<Readiness>;
  abstract getWishlist(db: Queryable, groupId: string, userId: string): Promise<Wishlist>;
  abstract markDrawn(tx: Queryable, groupId: string): Promise<void>;
  abstract markCompleted(tx: Queryable, groupId: string, completedBy: string | null): Promise<void>;
}

export type ChatSide = "GIVER" | "RECIPIENT";

/**
 * Доступ к анонимному чату по личному handle. counterpartId — внутреннее
 * поле для уведомлений; в ответы API его не включают.
 */
export interface ChatAccess {
  assignmentId: string;
  handle: string;
  side: ChatSide;
  groupId: string;
  groupName: string;
  groupState: GroupState;
  counterpartId: string;
  /** Имя получателя — только для стороны дарителя. */
  recipientName: string | null;
  counterpartActive: boolean;
}

/** Exchanges: назначения отдаются только точечно, никогда списком пар. */
export abstract class ExchangesPort {
  abstract getChatAccess(db: Queryable, handle: string, userId: string): Promise<ChatAccess | null>;
  abstract listChatAccess(db: Queryable, userId: string): Promise<ChatAccess[]>;
}

export interface OutboxEvent {
  type: "EMAIL_VERIFICATION" | "DRAW_COMPLETED" | "DRAW_FAILED" | "GIFT_REMINDER" | "GROUP_INVITE";
  /** null — письмо на адрес из payload.email (приглашение из импорта). */
  userId: string | null;
  payload?: Record<string, unknown>;
  /** Повторное событие с тем же ключом игнорируется. */
  dedupeKey?: string;
  notBefore?: Date;
}

export interface InAppNotification {
  type: string;
  title: string;
  body?: string | null;
  link?: string | null;
}

/** Notifications: событие сохраняется в текущей транзакции вызывающего. */
export abstract class NotificationOutbox {
  abstract enqueue(tx: Queryable, event: OutboxEvent): Promise<void>;
  abstract notify(tx: Queryable, userId: string, notification: InAppNotification): Promise<void>;
  abstract scheduleChatDigest(tx: Queryable, target: { assignmentId: string; side: ChatSide; userId: string }): Promise<void>;
}

/** GiftChat отвечает worker'у, нужен ли сейчас дайджест по каналу. */
export abstract class ChatDigestState {
  abstract unreadForDigest(db: Queryable, assignmentId: string, side: ChatSide): Promise<{ unread: number; readRecently: boolean; blocked: boolean }>;
}

/**
 * Участник удаления аккаунта. Identity вызывает всех в одной транзакции;
 * каждый модуль чистит или обезличивает только свои данные.
 */
export interface AccountDeletionParticipant {
  onAccountDeleted(tx: Queryable, userId: string): Promise<void>;
}

export const ACCOUNT_DELETION_PARTICIPANTS = Symbol("ACCOUNT_DELETION_PARTICIPANTS");
