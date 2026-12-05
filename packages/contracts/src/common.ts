import { z } from "zod";

export const AVATAR_PRESET_IDS = ["star", "tree", "snowflake", "gift", "bell", "moon", "ornament", "mitten"] as const;
export type AvatarPresetId = (typeof AVATAR_PRESET_IDS)[number];

export const CURRENCIES = ["KZT", "RUB", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const GROUP_STATES = ["DRAFT", "OPEN", "DRAWN", "COMPLETED", "CANCELLED"] as const;
export type GroupState = (typeof GROUP_STATES)[number];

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

/** Публичная часть профиля. Никогда не содержит email, id сессий и т. п. */
export interface PublicProfile {
  name: string;
  avatarPreset: AvatarPresetId;
}

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 50;

export const pageQuerySchema = z.object({
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_LIMIT).default(DEFAULT_PAGE_LIMIT),
});
export type PageQuery = z.infer<typeof pageQuerySchema>;

export const uuidSchema = z.uuid();
