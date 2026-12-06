import type { Currency, GroupState, MeetingFormat } from "@santaswipe/contracts";
import type { GroupRecord } from "../../contracts/ports";

export interface GroupRow {
  id: string;
  organizer_id: string;
  name: string;
  description: string;
  budget_minor: number;
  currency: Currency;
  draw_at: Date;
  gift_at: Date;
  timezone: string;
  state: GroupState;
  visibility: "PRIVATE" | "OPEN";
  city_id: string | null;
  format: MeetingFormat | null;
  capacity: number | null;
  completed_at: Date | null;
  cancel_reason: string | null;
  needs_attention: boolean;
  auto_draw: boolean;
  draw_failed_at: Date | null;
  corporate: boolean;
}

export const GROUP_COLUMNS = `g.id, g.organizer_id, g.name, g.description, g.budget_minor, g.currency, g.draw_at, g.gift_at,
  g.timezone, g.state, g.visibility, g.city_id, g.format, g.capacity, g.completed_at, g.cancel_reason, g.needs_attention,
  g.auto_draw, g.draw_failed_at, g.corporate`;

export function toRecord(row: GroupRow): GroupRecord {
  return {
    id: row.id,
    organizerId: row.organizer_id,
    name: row.name,
    state: row.state,
    drawAt: new Date(row.draw_at),
    giftAt: new Date(row.gift_at),
    timezone: row.timezone,
    visibility: row.visibility,
    capacity: row.capacity,
    corporate: row.corporate,
  };
}

/** Состояния, в которых состав ещё можно менять. */
export function isOpenState(state: GroupState): boolean {
  return state === "OPEN" || state === "DRAFT";
}
