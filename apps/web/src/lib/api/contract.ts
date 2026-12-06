// Форма ответов API по разделу 12 ТЗ v1.2.
// Когда Р1 опубликует packages/contracts, этот файл заменяется реэкспортом
// оттуда. Места, где ТЗ молчит и клиенту пришлось выбрать форму сам,
// перечислены в docs/contract-questions.md.

export const AVATAR_PRESET_IDS = [
  "star",
  "tree",
  "snowflake",
  "gift",
  "bell",
  "moon",
  "ornament",
  "mitten",
] as const;
export type AvatarPresetId = (typeof AVATAR_PRESET_IDS)[number];

export const CURRENCIES = ["KZT", "RUB", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export type GroupState = "DRAFT" | "OPEN" | "DRAWN" | "COMPLETED" | "CANCELLED";

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[]>;
    requestId?: string;
  };
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface PublicProfile {
  name: string;
  avatarPreset: AvatarPresetId;
}

import type { OnboardingState } from "@santaswipe/contracts";
export interface Me {
  id: string;
  email: string;
  emailVerified: boolean;
  profile: PublicProfile;
  onboarding?: OnboardingState;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface GroupSummary {
  id: string;
  name: string;
  state: GroupState;
  budgetMinor: number;
  currency: Currency;
  giftAt: string;
  isOrganizer: boolean;
  memberCount: number;
  corporate: boolean;
}

/** Лимиты участников: обычная группа и корпоративный режим. */
export const MAX_MEMBERS = 12;
export const CORPORATE_MAX_MEMBERS = 300;
export const memberLimit = (corporate: boolean) => (corporate ? CORPORATE_MAX_MEMBERS : MAX_MEMBERS);

export interface GroupMember {
  userId: string;
  name: string;
  avatarPreset: AvatarPresetId;
  isOrganizer: boolean;
  /** Приходит только организатору: он видит готовность, но не вишлисты. */
  isReady?: boolean;
}

export interface GroupDetails extends GroupSummary, OpenGroupDetails {
  description: string;
  drawAt: string;
  timezone: string;
  members: GroupMember[];
  me: { isReady: boolean; hasWishlistItems: boolean };
  needsAttention: boolean;
  autoDraw: boolean;
  /** Только организатору: автожеребьёвка в назначенную дату не прошла. */
  drawFailed?: boolean;
  completedAt: string | null;
  cancelReason: string | null;
}

export interface GroupInput extends Partial<OpenGroupInput> {
  name: string;
  description: string;
  budgetMinor: number;
  currency: Currency;
  drawAt: string;
  giftAt: string;
  timezone: string;
  autoDraw?: boolean;
  /** Только при создании. */
  corporate?: boolean;
}

export interface ImportResult {
  invited: number;
  skipped: number;
}

export interface ImportedInvite {
  email: string;
  joined: boolean;
}

export const DEMO_SCENARIOS = ["manual-draw", "auto-draw", "impossible", "exchange", "reveal", "corporate"] as const;
export type DemoScenario = (typeof DEMO_SCENARIOS)[number];

export interface Invite {
  token: string;
  code: string;
  expiresAt: string;
}

export interface WishlistItem {
  id?: string;
  title: string;
  comment: string;
  url: string;
}

export interface Wishlist {
  items: WishlistItem[];
  avoidText: string;
  sizes: string;
}

export interface Exclusion {
  giverId: string;
  recipientId: string;
}

export interface MyAssignment {
  outgoing: {
    recipient: PublicProfile;
    wishlist: Wishlist;
    chatHandle: string;
    boughtAt: string | null;
    revealedAt: string | null;
    publishedAt: string | null;
  };
  incoming: {
    chatHandle: string;
    receivedAt: string | null;
    /** null, пока Санта сам не раскрылся. */
    santa: PublicProfile | null;
  };
}

export interface Progress {
  boughtCount: number;
  receivedCount: number;
  totalCount: number;
}

export interface RevealPair {
  giver: PublicProfile;
  recipient: PublicProfile;
}

export type ChatDirection = "outgoing" | "incoming";
export type ChatStatus = "active" | "closed" | "unavailable";

export interface GiftChatSummary {
  handle: string;
  direction: ChatDirection;
  groupId: string;
  groupName: string;
  /** Имя получателя — только в исходящем чате. Во входящем всегда null. */
  recipientName: string | null;
  unreadCount: number;
  lastMessageAt: string | null;
  status: ChatStatus;
  blockedByMe: boolean;
}

export interface GiftMessage {
  id: string;
  clientMessageId: string | null;
  body: string;
  createdAt: string;
  mine: boolean;
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  createdAt: string;
  readAt: string | null;
}

// ---------------------------------------------------------------------------
// P1a: короткая анкета, открытые группы, свайпы и заявки.
// Всё ниже используется только при включённом FEATURE_GROUP_DISCOVERY.
// ---------------------------------------------------------------------------

export const MEETING_FORMATS = ["ONLINE", "OFFLINE", "BOTH"] as const;
export type MeetingFormat = (typeof MEETING_FORMATS)[number];

export const MEETING_GOALS = ["FRIENDS", "LEISURE", "PROJECTS"] as const;
export type MeetingGoal = (typeof MEETING_GOALS)[number];

export type GroupVisibility = "PRIVATE" | "OPEN";

/** Запись справочника городов или интересов. */
export interface DictionaryItem {
  id: string;
  name: string;
}

export interface Dictionaries {
  cities: DictionaryItem[];
  interests: DictionaryItem[];
}

/** Короткая анкета P1a. Приходит в GET /me, сохраняется через PATCH /me/profile. */
export interface Questionnaire {
  bio: string;
  cityId: string | null;
  format: MeetingFormat | null;
  goals: MeetingGoal[];
  interestIds: string[];
}

export interface MeWithQuestionnaire extends Me {
  /** Нет в P0-ответе сервера; появляется вместе с P1a. */
  questionnaire?: Questionnaire;
}

/** Поля открытой группы. Для закрытой группы не отправляются. */
export interface OpenGroupInput {
  visibility: GroupVisibility;
  cityId?: string;
  format?: MeetingFormat;
  interestIds?: string[];
  capacity?: number;
}

export interface OpenGroupDetails {
  visibility?: GroupVisibility;
  cityId?: string | null;
  format?: MeetingFormat | null;
  interestIds?: string[];
  capacity?: number | null;
}

/** Карточка открытой группы в ленте: только публичные данные, без участников. */
export interface DiscoverableGroup {
  id: string;
  name: string;
  description: string;
  city: DictionaryItem | null;
  format: MeetingFormat;
  interests: DictionaryItem[];
  /** Интересы, совпавшие с анкетой, — их показываем первыми. */
  sharedInterestIds: string[];
  budgetMinor: number;
  currency: Currency;
  drawAt: string;
  giftAt: string;
  timezone: string;
  memberCount: number;
  capacity: number;
}

export interface DiscoveryFilters {
  cityId?: string;
  format?: MeetingFormat;
}

export type SwipeDecision = "LIKE" | "SKIP";
export type JoinRequestStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export interface SwipeResult {
  decision: SwipeDecision;
  /** Для LIKE по группе — созданная (или уже существующая) заявка. */
  joinRequest: { id: string; status: JoinRequestStatus } | null;
}

export interface JoinRequest {
  id: string;
  status: JoinRequestStatus;
  createdAt: string;
  applicant: PublicProfile & { interests: DictionaryItem[] };
}
