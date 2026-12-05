import { z } from "zod";
import type { Currency, PublicProfile } from "./common";

export const MEETING_FORMATS = ["ONLINE", "OFFLINE", "BOTH"] as const;
export type MeetingFormat = (typeof MEETING_FORMATS)[number];

export const MEETING_GOALS = ["FRIENDS", "LEISURE", "PROJECTS"] as const;
export type MeetingGoal = (typeof MEETING_GOALS)[number];

export const MIN_INTERESTS = 3;
export const MAX_INTERESTS = 10;

export interface DictionaryItem {
  id: string;
  name: string;
}

export interface Dictionaries {
  cities: DictionaryItem[];
  interests: DictionaryItem[];
}

export interface Questionnaire {
  bio: string;
  cityId: string | null;
  format: MeetingFormat | null;
  goals: MeetingGoal[];
  interestIds: string[];
}

export const questionnaireSchema = z
  .object({
    bio: z.string().trim().max(500).default(""),
    cityId: z.string().min(1, "Выберите город").max(64),
    format: z.enum(MEETING_FORMATS),
    goals: z.array(z.enum(MEETING_GOALS)).min(1, "Выберите хотя бы одну цель").max(3),
    interestIds: z
      .array(z.string().max(64))
      .min(MIN_INTERESTS, `Выберите хотя бы ${MIN_INTERESTS} интереса`)
      .max(MAX_INTERESTS, `Можно выбрать до ${MAX_INTERESTS} интересов`),
  })
  .strict();

export interface DiscoverableGroup {
  id: string;
  name: string;
  description: string;
  city: DictionaryItem | null;
  format: MeetingFormat;
  interests: DictionaryItem[];
  sharedInterestIds: string[];
  budgetMinor: number;
  currency: Currency;
  drawAt: string;
  giftAt: string;
  timezone: string;
  memberCount: number;
  capacity: number;
}

export const discoveryGroupsQuerySchema = z.object({
  cityId: z.string().max(64).optional(),
  format: z.enum(["ONLINE", "OFFLINE"]).optional(),
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const SWIPE_DECISIONS = ["LIKE", "SKIP"] as const;
export type SwipeDecision = (typeof SWIPE_DECISIONS)[number];
export type JoinRequestStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export const swipeSchema = z
  .object({
    targetGroupId: z.uuid(),
    decision: z.enum(SWIPE_DECISIONS),
  })
  .strict();

export interface SwipeResult {
  decision: SwipeDecision;
  joinRequest: { id: string; status: JoinRequestStatus } | null;
}

export interface JoinRequest {
  id: string;
  status: JoinRequestStatus;
  createdAt: string;
  applicant: PublicProfile & { interests: DictionaryItem[] };
}

export const joinRequestDecisionSchema = z.object({ decision: z.enum(["ACCEPT", "REJECT"]) }).strict();
