import type { MeetingFormat, MeetingGoal } from "@/lib/api/contract";

export const FORMAT_LABELS: Record<MeetingFormat, string> = {
  ONLINE: "Онлайн",
  OFFLINE: "Вживую",
  BOTH: "Онлайн и вживую",
};

export const GOAL_LABELS: Record<MeetingGoal, string> = {
  FRIENDS: "Новые друзья",
  LEISURE: "Компания для досуга",
  PROJECTS: "Совместные проекты",
};
