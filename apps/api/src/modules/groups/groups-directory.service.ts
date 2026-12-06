import { Injectable } from "@nestjs/common";
import type { Currency, DiscoverableGroup, MeetingFormat } from "@santaswipe/contracts";
import { Database, isoRequired } from "../../shared/db";

export interface DiscoverableQuery {
  userId: string;
  interestIds: readonly string[];
  excludeGroupIds: readonly string[];
  filters: { cityId?: string; format?: "ONLINE" | "OFFLINE" };
  /** Стабильное перемешивание при равном совпадении — своё для каждой сессии выдачи. */
  seed: string;
  after: { s: number; h: string } | null;
  limit: number;
}

interface Row {
  id: string;
  name: string;
  description: string;
  city_id: string | null;
  city_name: string | null;
  format: MeetingFormat;
  budget_minor: number;
  currency: Currency;
  draw_at: Date;
  gift_at: Date;
  timezone: string;
  capacity: number;
  member_count: number;
  shared: number;
  h: string;
}

/**
 * Карточки открытых групп для ленты «Компании». Только публичные поля:
 * без участников, организатора и приглашений (раздел 4 ТЗ).
 */
@Injectable()
export class GroupsDirectory {
  constructor(private readonly db: Database) {}

  async listDiscoverable(q: DiscoverableQuery): Promise<{ items: (DiscoverableGroup & { rank: { s: number; h: string } })[]; hasMore: boolean }> {
    const rows = await this.db.query<Row>(
      `WITH candidates AS (
         SELECT g.id, g.name, g.description, g.city_id, c.name AS city_name, g.format, g.budget_minor, g.currency,
                g.draw_at, g.gift_at, g.timezone, g.capacity,
                (SELECT count(*)::int FROM group_members m WHERE m.group_id = g.id) AS member_count,
                (SELECT count(*)::int FROM group_interests gi WHERE gi.group_id = g.id AND gi.interest_id = ANY($2::text[])) AS shared,
                md5(g.id::text || $3) AS h
         FROM groups g
         LEFT JOIN cities c ON c.id = g.city_id
         WHERE g.visibility = 'OPEN' AND g.state = 'OPEN'
           AND ($4::text IS NULL OR g.city_id = $4)
           AND ($5::text IS NULL OR g.format = $5 OR g.format = 'BOTH')
           AND g.id <> ALL($6::uuid[])
           AND NOT EXISTS (SELECT 1 FROM group_members m WHERE m.group_id = g.id AND m.user_id = $1)
           AND NOT EXISTS (SELECT 1 FROM join_requests jr WHERE jr.group_id = g.id AND jr.user_id = $1)
       )
       SELECT * FROM candidates
       WHERE member_count < capacity
         AND ($7::int IS NULL OR shared < $7 OR (shared = $7 AND h > $8))
       ORDER BY shared DESC, h ASC
       LIMIT $9`,
      [
        q.userId,
        [...q.interestIds],
        q.seed,
        q.filters.cityId ?? null,
        q.filters.format ?? null,
        [...q.excludeGroupIds],
        q.after?.s ?? null,
        q.after?.h ?? null,
        q.limit + 1,
      ],
    );

    const page = rows.slice(0, q.limit);
    const interests = await this.interestsFor(page.map((r) => r.id));
    const mine = new Set(q.interestIds);
    return {
      hasMore: rows.length > q.limit,
      items: page.map((r) => {
        const list = interests.get(r.id) ?? [];
        return {
          id: r.id,
          name: r.name,
          description: r.description,
          city: r.city_id ? { id: r.city_id, name: r.city_name ?? r.city_id } : null,
          format: r.format,
          interests: list,
          sharedInterestIds: list.filter((i) => mine.has(i.id)).map((i) => i.id),
          budgetMinor: r.budget_minor,
          currency: r.currency,
          drawAt: isoRequired(r.draw_at),
          giftAt: isoRequired(r.gift_at),
          timezone: r.timezone,
          memberCount: r.member_count,
          capacity: r.capacity,
          rank: { s: r.shared, h: r.h },
        };
      }),
    };
  }

  private async interestsFor(groupIds: string[]) {
    const result = new Map<string, { id: string; name: string }[]>();
    if (groupIds.length === 0) return result;
    const rows = await this.db.query<{ group_id: string; id: string; name: string }>(
      `SELECT gi.group_id, i.id, i.name FROM group_interests gi JOIN interests i ON i.id = gi.interest_id
       WHERE gi.group_id = ANY($1::uuid[]) ORDER BY i.name`,
      [groupIds],
    );
    for (const row of rows) {
      const list = result.get(row.group_id) ?? [];
      list.push({ id: row.id, name: row.name });
      result.set(row.group_id, list);
    }
    return result;
  }
}
