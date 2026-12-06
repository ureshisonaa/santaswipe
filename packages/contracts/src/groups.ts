import { z } from "zod";
import { CURRENCIES, type AvatarPresetId, type Currency, type GroupState, type PublicProfile } from "./common";
import { MEETING_FORMATS, type MeetingFormat } from "./discovery";

export const MIN_MEMBERS = 3;
export const MAX_MEMBERS = 12;
/** Корпоративный режим: большие группы и импорт списка участников. */
export const CORPORATE_MAX_MEMBERS = 300;
export const IMPORT_MAX_EMAILS = 300;

export const memberLimit = (corporate: boolean) => (corporate ? CORPORATE_MAX_MEMBERS : MAX_MEMBERS);
export const MAX_BUDGET_MINOR = 1_000_000_000;

export const GROUP_VISIBILITIES = ["PRIVATE", "OPEN"] as const;
export type GroupVisibility = (typeof GROUP_VISIBILITIES)[number];

const groupFields = {
  name: z.string().trim().min(2, "Название — от 2 символов").max(60, "Название — до 60 символов"),
  description: z.string().trim().max(500, "Описание — до 500 символов").default(""),
  budgetMinor: z.number().int().positive("Бюджет должен быть больше нуля").max(MAX_BUDGET_MINOR),
  currency: z.enum(CURRENCIES),
  drawAt: z.iso.datetime({ offset: true }),
  giftAt: z.iso.datetime({ offset: true }),
  timezone: z.string().min(1).max(64),
  // P1a. Сервер принимает их, только когда включён FEATURE_GROUP_DISCOVERY.
  visibility: z.enum(GROUP_VISIBILITIES).optional(),
  cityId: z.string().max(64).optional(),
  format: z.enum(MEETING_FORMATS).optional(),
  interestIds: z.array(z.string().max(64)).max(10).optional(),
  capacity: z.number().int().min(MIN_MEMBERS).max(MAX_MEMBERS).optional(),
  /** Жеребьёвка сама проходит в drawAt. По умолчанию включена. */
  autoDraw: z.boolean().optional(),
  /** Задаётся только при создании: меняет лимит участников. */
  corporate: z.boolean().optional(),
};

export const createGroupSchema = z.object(groupFields).strict();
export type GroupInput = z.infer<typeof createGroupSchema>;

export const updateGroupSchema = z.object(groupFields).omit({ corporate: true }).partial().strict();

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

export interface GroupMember {
  userId: string;
  name: string;
  avatarPreset: AvatarPresetId;
  isOrganizer: boolean;
  /** Только для организатора: готовность видна, вишлисты — нет. */
  isReady?: boolean;
}

export interface GroupDetails extends GroupSummary {
  description: string;
  drawAt: string;
  timezone: string;
  members: GroupMember[];
  me: { isReady: boolean; hasWishlistItems: boolean };
  needsAttention: boolean;
  autoDraw: boolean;
  /** Только организатору: автожеребьёвка не удалась, нужен ручной запуск. */
  drawFailed?: boolean;
  completedAt: string | null;
  cancelReason: string | null;
  visibility?: GroupVisibility;
  cityId?: string | null;
  format?: MeetingFormat | null;
  interestIds?: string[];
  capacity?: number | null;
}

export interface Invite {
  token: string;
  code: string;
  expiresAt: string;
}

export const importMembersSchema = z
  .object({
    emails: z
      .array(z.string().trim().toLowerCase().pipe(z.email("Неверный адрес")))
      .min(1)
      .max(IMPORT_MAX_EMAILS),
  })
  .strict();

export interface ImportResult {
  invited: number;
  skipped: number;
}

export interface ImportedInvite {
  email: string;
  joined: boolean;
}

export const joinByInviteSchema = z.union([
  z.object({ token: z.string().min(16).max(200) }).strict(),
  z.object({ code: z.string().trim().min(4).max(32) }).strict(),
]);

export const readySchema = z.object({ ready: z.boolean() }).strict();

export const WISHLIST_MAX_ITEMS = 20;

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Ссылка должна начинаться с http:// или https://")
  .refine((v) => {
    if (v === "") return true;
    try {
      new URL(v);
      return true;
    } catch {
      return false;
    }
  }, "Неверная ссылка");

export const wishlistSchema = z
  .object({
    items: z
      .array(
        z.object({
          id: z.string().optional(),
          title: z.string().trim().min(1, "Укажите название").max(100),
          comment: z.string().trim().max(300).default(""),
          url: httpUrl.default(""),
        }),
      )
      .max(WISHLIST_MAX_ITEMS),
    avoidText: z.string().trim().max(500).default(""),
    sizes: z.string().trim().max(300).default(""),
  })
  .strict();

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

export const cancelGroupSchema = z.object({ reason: z.string().trim().max(500).default("") }).strict();
export const completeGroupSchema = z.object({ confirm: z.literal(true) }).strict();
/** Прекращение участия после жеребьёвки: только с явным подтверждением. */
export const withdrawSchema = z.object({ confirm: z.literal(true) }).strict();

export type { PublicProfile };
