import { Injectable } from "@nestjs/common";
import {
  ERROR_CODES,
  type DiscoverableGroup,
  type Page,
  type SwipeDecision,
  type SwipeResult,
} from "@santaswipe/contracts";
import { z } from "zod";
import { AppConfig } from "../../bootstrap/config";
import type { AccountDeletionParticipant } from "../../contracts/ports";
import { decodeCursor, encodeCursor } from "../../shared/cursor";
import { Database, one, type Queryable } from "../../shared/db";
import { conflict, notFound } from "../../shared/errors";
import { GroupsDirectory } from "../groups/groups-directory.service";
import { JoinRequestsService } from "../groups/join-requests.service";
import { ProfilesService } from "../profiles/profiles.service";

const cursorSchema = z.object({ s: z.number().int(), h: z.string().regex(/^[0-9a-f]{32}$/) });

/**
 * Лента открытых групп и решения свайпов (P1a). Подбор без языковой модели:
 * фильтр по городу и формату, затем ранжирование по общим интересам.
 */
@Injectable()
export class DiscoveryService implements AccountDeletionParticipant {
  constructor(
    private readonly db: Database,
    private readonly config: AppConfig,
    private readonly profiles: ProfilesService,
    private readonly directory: GroupsDirectory,
    private readonly joinRequests: JoinRequestsService,
  ) {}

  private assertEnabled() {
    if (!this.config.features.groupDiscovery) throw notFound();
  }

  async listGroups(
    userId: string,
    sessionSeed: string,
    query: { cityId?: string; format?: "ONLINE" | "OFFLINE"; cursor?: string; limit: number },
  ): Promise<Page<DiscoverableGroup>> {
    this.assertEnabled();
    const questionnaire = await this.profiles.getQuestionnaire(userId);
    if (!this.profiles.isComplete(questionnaire)) {
      throw conflict(ERROR_CODES.QUESTIONNAIRE_INCOMPLETE, "Сначала заполните анкету");
    }
    const swiped = await this.db.query<{ target_group_id: string }>(
      `SELECT target_group_id FROM swipes WHERE actor_id = $1 AND target_group_id IS NOT NULL`,
      [userId],
    );
    const { items, hasMore } = await this.directory.listDiscoverable({
      userId,
      interestIds: questionnaire.interestIds,
      excludeGroupIds: swiped.map((s) => s.target_group_id),
      filters: { cityId: query.cityId, format: query.format },
      seed: sessionSeed,
      after: decodeCursor(cursorSchema, query.cursor),
      limit: query.limit,
    });
    const last = items[items.length - 1];
    return {
      items: items.map(({ rank: _rank, ...card }) => card),
      nextCursor: hasMore && last ? encodeCursor(last.rank) : null,
    };
  }

  /**
   * Свайп по группе. LIKE создаёт заявку в той же транзакции: при ошибке
   * откатываются и свайп, и заявка. Повторный свайп возвращает ту же заявку.
   */
  async swipeGroup(userId: string, groupId: string, decision: SwipeDecision): Promise<SwipeResult> {
    this.assertEnabled();
    return this.db.transaction(async (tx) => {
      const group = await one<{ visibility: string }>(tx, `SELECT visibility FROM groups WHERE id = $1`, [groupId]);
      if (!group || group.visibility !== "OPEN") throw notFound("Группа не найдена");

      await tx.query(
        `INSERT INTO swipes (actor_id, target_group_id, decision) VALUES ($1, $2, $3)
         ON CONFLICT (actor_id, target_group_id) DO UPDATE SET decision = EXCLUDED.decision, created_at = now()`,
        [userId, groupId, decision],
      );
      const joinRequest = decision === "LIKE" ? await this.joinRequests.requestJoin(tx, groupId, userId) : null;
      return { decision, joinRequest };
    });
  }

  async onAccountDeleted(tx: Queryable, userId: string): Promise<void> {
    await tx.query(`DELETE FROM swipes WHERE actor_id = $1 OR target_user_id = $1`, [userId]);
  }
}
