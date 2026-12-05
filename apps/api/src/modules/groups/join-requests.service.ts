import { Injectable } from "@nestjs/common";
import { ERROR_CODES, type JoinRequest, type JoinRequestStatus, type Page } from "@santaswipe/contracts";
import { AppConfig } from "../../bootstrap/config";
import { NotificationOutbox, ProfileDirectory } from "../../contracts/ports";
import { Database, isoRequired, one, type Queryable } from "../../shared/db";
import { conflict, forbidden, notFound } from "../../shared/errors";
import { isOpenState } from "./group-record";
import { GroupsService } from "./groups.service";

/** Заявки в открытые группы (P1a). Решение свайпа и заявка — одна транзакция вызывающего. */
@Injectable()
export class JoinRequestsService {
  constructor(
    private readonly db: Database,
    private readonly config: AppConfig,
    private readonly groups: GroupsService,
    private readonly profiles: ProfileDirectory,
    private readonly outbox: NotificationOutbox,
  ) {}

  private assertEnabled() {
    if (!this.config.features.groupDiscovery) throw notFound();
  }

  /**
   * Создаёт заявку или возвращает существующую. Повторный свайп не создаёт
   * вторую заявку; после отказа новая возможна только по приглашению.
   */
  async requestJoin(tx: Queryable, groupId: string, userId: string): Promise<{ id: string; status: JoinRequestStatus }> {
    this.assertEnabled();
    const group = await this.groups.lockGroup(tx, groupId);
    if (!group || group.visibility !== "OPEN") throw notFound("Группа не найдена");

    const existing = await one<{ id: string; status: JoinRequestStatus }>(
      tx,
      `SELECT id, status FROM join_requests WHERE group_id = $1 AND user_id = $2`,
      [groupId, userId],
    );
    if (existing?.status === "REJECTED") {
      throw conflict(ERROR_CODES.JOIN_REQUEST_REJECTED, "Организатор уже отклонил заявку");
    }
    if (existing) return existing;

    if (!isOpenState(group.state)) throw conflict(ERROR_CODES.GROUP_NOT_DISCOVERABLE, "Группа больше не принимает заявки");
    const member = await one(tx, `SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2`, [groupId, userId]);
    if (member) throw conflict(ERROR_CODES.GROUP_NOT_DISCOVERABLE, "Вы уже в этой группе");
    const { memberCount } = await this.groups.getReadiness(tx, groupId);
    if (group.capacity !== null && memberCount >= group.capacity) {
      throw conflict(ERROR_CODES.GROUP_FULL, "В группе больше нет мест");
    }

    const created = await one<{ id: string; status: JoinRequestStatus }>(
      tx,
      `INSERT INTO join_requests (group_id, user_id) VALUES ($1, $2) RETURNING id, status`,
      [groupId, userId],
    );
    await this.outbox.notify(tx, group.organizerId, {
      type: "JOIN_REQUEST_CREATED",
      title: `Новая заявка в группу «${group.name}»`,
      link: `/groups/${groupId}`,
    });
    return created!;
  }

  async request(groupId: string, userId: string) {
    return this.db.transaction((tx) => this.requestJoin(tx, groupId, userId));
  }

  async listPending(groupId: string, userId: string, limit: number): Promise<Page<JoinRequest>> {
    this.assertEnabled();
    const group = await this.groups.assertMember(this.db, groupId, userId);
    if (group.organizerId !== userId) throw forbidden("Заявки видит только организатор");
    const rows = await this.db.query<{ id: string; user_id: string; status: JoinRequestStatus; created_at: Date }>(
      `SELECT id, user_id, status, created_at FROM join_requests
       WHERE group_id = $1 AND status = 'PENDING' ORDER BY created_at LIMIT $2`,
      [groupId, limit],
    );
    const ids = rows.map((r) => r.user_id);
    const [profiles, interests] = await Promise.all([this.profiles.getPublicProfiles(ids), this.profiles.getInterests(ids)]);
    return {
      items: rows.map((r) => ({
        id: r.id,
        status: r.status,
        createdAt: isoRequired(r.created_at),
        applicant: {
          name: profiles.get(r.user_id)?.name ?? "Участник",
          avatarPreset: profiles.get(r.user_id)?.avatarPreset ?? "star",
          interests: interests.get(r.user_id) ?? [],
        },
      })),
      nextCursor: null,
    };
  }

  /** Решение организатора под блокировкой группы: проверяются фаза и свободное место. */
  async decide(groupId: string, userId: string, requestId: string, decision: "ACCEPT" | "REJECT"): Promise<void> {
    this.assertEnabled();
    await this.db.transaction(async (tx) => {
      const group = await this.groups.lockGroup(tx, groupId);
      if (!group) throw notFound("Группа не найдена");
      await this.groups.assertMember(tx, groupId, userId);
      if (group.organizerId !== userId) throw forbidden("Решение принимает организатор");

      const request = await one<{ user_id: string; status: JoinRequestStatus }>(
        tx,
        `SELECT user_id, status FROM join_requests WHERE id = $1 AND group_id = $2 FOR UPDATE`,
        [requestId, groupId],
      );
      if (!request) throw notFound("Заявка не найдена");
      if (request.status !== "PENDING") throw conflict(ERROR_CODES.JOIN_REQUEST_ALREADY_DECIDED, "По заявке уже есть решение");

      if (decision === "ACCEPT") {
        await this.groups.addMember(tx, group, request.user_id);
      }
      await tx.query(`UPDATE join_requests SET status = $2, decided_at = now(), decided_by = $3 WHERE id = $1`, [
        requestId,
        decision === "ACCEPT" ? "ACCEPTED" : "REJECTED",
        userId,
      ]);
      await this.outbox.notify(tx, request.user_id, {
        type: decision === "ACCEPT" ? "JOIN_REQUEST_ACCEPTED" : "JOIN_REQUEST_REJECTED",
        title:
          decision === "ACCEPT"
            ? `Вас приняли в группу «${group.name}»`
            : `Заявку в группу «${group.name}» отклонили`,
        link: decision === "ACCEPT" ? `/groups/${groupId}` : null,
      });
    });
  }
}
