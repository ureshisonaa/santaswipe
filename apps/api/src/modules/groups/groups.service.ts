import { Injectable } from "@nestjs/common";
import {
  ERROR_CODES,
  memberLimit,
  type GroupDetails,
  type GroupInput,
  type GroupSummary,
  type Page,
  type Wishlist,
} from "@santaswipe/contracts";
import { AppConfig } from "../../bootstrap/config";
import {
  GroupsPort,
  NotificationOutbox,
  ProfileDirectory,
  UserDirectory,
  type AccountDeletionParticipant,
  type GroupRecord,
  type Readiness,
} from "../../contracts/ports";
import { Database, iso, isoRequired, one, type Queryable } from "../../shared/db";
import { conflict, forbidden, notFound, unprocessable } from "../../shared/errors";
import { isValidTimeZone } from "../../shared/time";
import { GROUP_COLUMNS, isOpenState, toRecord, type GroupRow } from "./group-record";

type GroupUpdate = Partial<GroupInput>;

const SUMMARY_SQL = `
  SELECT ${GROUP_COLUMNS},
         (SELECT count(*)::int FROM group_members m WHERE m.group_id = g.id AND m.withdrawn_at IS NULL) AS member_count
  FROM groups g`;

type SummaryRow = GroupRow & { member_count: number };

export type WithdrawalListener = (tx: Queryable, groupId: string, userId: string, groupName: string) => Promise<void>;

@Injectable()
export class GroupsService extends GroupsPort implements AccountDeletionParticipant {
  constructor(
    private readonly db: Database,
    private readonly config: AppConfig,
    private readonly profiles: ProfileDirectory,
    private readonly users: UserDirectory,
    private readonly outbox: NotificationOutbox,
  ) {
    super();
  }

  // --- GroupsPort -----------------------------------------------------------

  async lockGroup(tx: Queryable, groupId: string): Promise<GroupRecord | null> {
    const row = await one<GroupRow>(tx, `SELECT ${GROUP_COLUMNS} FROM groups g WHERE g.id = $1 FOR UPDATE`, [groupId]);
    return row ? toRecord(row) : null;
  }

  async getGroup(db: Queryable, groupId: string): Promise<GroupRecord | null> {
    const row = await one<GroupRow>(db, `SELECT ${GROUP_COLUMNS} FROM groups g WHERE g.id = $1`, [groupId]);
    return row ? toRecord(row) : null;
  }

  async assertMember(db: Queryable, groupId: string, userId: string): Promise<GroupRecord> {
    const row = await one<GroupRow>(
      db,
      `SELECT ${GROUP_COLUMNS} FROM groups g
       JOIN group_members m ON m.group_id = g.id AND m.user_id = $2 AND m.withdrawn_at IS NULL
       WHERE g.id = $1`,
      [groupId, userId],
    );
    if (!row) throw notFound("Группа не найдена");
    return toRecord(row);
  }

  async isActiveMember(db: Queryable, groupId: string, userId: string): Promise<boolean> {
    const row = await one(db, `SELECT 1 FROM group_members m WHERE m.group_id = $1 AND m.user_id = $2 AND m.withdrawn_at IS NULL`, [groupId, userId]);
    return row !== null;
  }

  async getMemberIds(db: Queryable, groupId: string): Promise<string[]> {
    const rows = await db.query<{ user_id: string }>(
      `SELECT user_id FROM group_members WHERE group_id = $1 AND withdrawn_at IS NULL ORDER BY joined_at, user_id`,
      [groupId],
    );
    return rows.map((r) => r.user_id);
  }

  async getReadiness(db: Queryable, groupId: string): Promise<Readiness> {
    const row = await one<Readiness>(
      db,
      `SELECT count(*)::int AS "memberCount",
              count(*) FILTER (WHERE m.ready_at IS NULL)::int AS "notReady",
              count(*) FILTER (WHERE NOT EXISTS (
                SELECT 1 FROM wishlists w JOIN wishlist_items i ON i.wishlist_id = w.id
                WHERE w.group_id = m.group_id AND w.user_id = m.user_id))::int AS "emptyWishlists"
       FROM group_members m WHERE m.group_id = $1`,
      [groupId],
    );
    return row ?? { memberCount: 0, notReady: 0, emptyWishlists: 0 };
  }

  async getWishlist(db: Queryable, groupId: string, userId: string): Promise<Wishlist> {
    const wishlist = await one<{ id: string; avoid_text: string; sizes: string }>(
      db,
      `SELECT id, avoid_text, sizes FROM wishlists WHERE group_id = $1 AND user_id = $2`,
      [groupId, userId],
    );
    if (!wishlist) return { items: [], avoidText: "", sizes: "" };
    const items = await db.query<{ id: string; title: string; comment: string; url: string }>(
      `SELECT id, title, comment, url FROM wishlist_items WHERE wishlist_id = $1 ORDER BY position`,
      [wishlist.id],
    );
    return { items, avoidText: wishlist.avoid_text, sizes: wishlist.sizes };
  }

  async markDrawn(tx: Queryable, groupId: string): Promise<void> {
    await tx.query(`UPDATE groups SET state = 'DRAWN', drawn_at = now(), updated_at = now() WHERE id = $1`, [groupId]);
    await this.closeEnrollment(tx, groupId);
  }

  /** Отключает приглашения и закрывает ожидающие заявки: после жеребьёвки или отмены состав не меняется. */
  private async closeEnrollment(tx: Queryable, groupId: string) {
    await tx.query(`UPDATE group_invites SET revoked_at = now() WHERE group_id = $1 AND revoked_at IS NULL`, [groupId]);
    await tx.query(
      `UPDATE join_requests SET status = 'REJECTED', decided_at = now() WHERE group_id = $1 AND status = 'PENDING'`,
      [groupId],
    );
  }

  async markCompleted(tx: Queryable, groupId: string, completedBy: string | null): Promise<void> {
    await tx.query(
      `UPDATE groups SET state = 'COMPLETED', completed_at = now(), completed_by = $2, updated_at = now()
       WHERE id = $1 AND state = 'DRAWN'`,
      [groupId, completedBy],
    );
  }

  // --- Чтение ---------------------------------------------------------------

  async listMine(userId: string, limit: number): Promise<Page<GroupSummary>> {
    const rows = await this.db.query<SummaryRow>(
      `${SUMMARY_SQL}
       JOIN group_members me ON me.group_id = g.id AND me.user_id = $1 AND me.withdrawn_at IS NULL
       ORDER BY CASE g.state WHEN 'OPEN' THEN 0 WHEN 'DRAWN' THEN 1 WHEN 'DRAFT' THEN 2 ELSE 3 END, g.gift_at
       LIMIT $2`,
      [userId, limit],
    );
    return { items: rows.map((r) => this.toSummary(r, userId)), nextCursor: null };
  }

  private toSummary(row: SummaryRow, userId: string): GroupSummary {
    return {
      id: row.id,
      name: row.name,
      state: row.state,
      budgetMinor: row.budget_minor,
      currency: row.currency,
      giftAt: isoRequired(row.gift_at),
      isOrganizer: row.organizer_id === userId,
      memberCount: row.member_count,
      corporate: row.corporate,
    };
  }

  async getDetails(groupId: string, userId: string, db: Queryable = this.db): Promise<GroupDetails> {
    const row = await one<SummaryRow>(
      db,
      `${SUMMARY_SQL} JOIN group_members me ON me.group_id = g.id AND me.user_id = $2 AND me.withdrawn_at IS NULL WHERE g.id = $1`,
      [groupId, userId],
    );
    if (!row) throw notFound("Группа не найдена");
    const isOrganizer = row.organizer_id === userId;

    const members = await db.query<{ user_id: string; ready_at: Date | null; has_items: boolean }>(
      `SELECT m.user_id, m.ready_at,
              EXISTS (SELECT 1 FROM wishlists w JOIN wishlist_items i ON i.wishlist_id = w.id
                      WHERE w.group_id = m.group_id AND w.user_id = m.user_id) AS has_items
       FROM group_members m WHERE m.group_id = $1 AND m.withdrawn_at IS NULL
       ORDER BY (m.user_id = $2) DESC, m.joined_at, m.user_id`,
      [groupId, row.organizer_id],
    );
    const profiles = await this.profiles.getPublicProfiles(members.map((m) => m.user_id), db);
    const me = members.find((m) => m.user_id === userId);

    const details: GroupDetails = {
      ...this.toSummary(row, userId),
      description: row.description,
      drawAt: isoRequired(row.draw_at),
      timezone: row.timezone,
      members: members.map((m) => {
        const profile = profiles.get(m.user_id);
        return {
          userId: m.user_id,
          name: profile?.name ?? "Участник",
          avatarPreset: profile?.avatarPreset ?? "star",
          isOrganizer: m.user_id === row.organizer_id,
          // Готовность видит только организатор, и то без содержимого вишлистов.
          ...(isOrganizer ? { isReady: m.ready_at !== null } : {}),
        };
      }),
      me: { isReady: Boolean(me?.ready_at), hasWishlistItems: Boolean(me?.has_items) },
      needsAttention: row.needs_attention,
      autoDraw: row.auto_draw,
      ...(isOrganizer ? { drawFailed: row.draw_failed_at !== null } : {}),
      completedAt: iso(row.completed_at),
      cancelReason: row.cancel_reason,
    };

    if (this.config.features.groupDiscovery) {
      const interests = await db.query<{ interest_id: string }>(
        `SELECT interest_id FROM group_interests WHERE group_id = $1 ORDER BY interest_id`,
        [groupId],
      );
      Object.assign(details, {
        visibility: row.visibility,
        cityId: row.city_id,
        format: row.format,
        capacity: row.capacity,
        interestIds: interests.map((i) => i.interest_id),
      });
    }
    return details;
  }

  // --- Создание и правила ---------------------------------------------------

  /** Без флага P1a поля открытой группы игнорируются: клиент P0 их не шлёт. */
  private discoveryFields(input: GroupUpdate): GroupUpdate {
    if (this.config.features.groupDiscovery) return input;
    const { visibility: _v, cityId: _c, format: _f, interestIds: _i, capacity: _cap, ...rest } = input;
    return rest;
  }

  private validateRules(merged: {
    drawAt: Date;
    giftAt: Date;
    timezone: string;
    visibility: "PRIVATE" | "OPEN";
    cityId: string | null;
    format: string | null;
    capacity: number | null;
    interestCount: number;
    corporate: boolean;
  }) {
    const fieldErrors: Record<string, string[]> = {};
    if (merged.corporate && merged.visibility === "OPEN") {
      fieldErrors.visibility = ["Корпоративная группа может быть только закрытой"];
    }
    if (!(merged.drawAt < merged.giftAt)) fieldErrors.giftAt = ["Вручение должно быть позже жеребьёвки"];
    if (!isValidTimeZone(merged.timezone)) fieldErrors.timezone = ["Неизвестный часовой пояс"];
    if (merged.visibility === "OPEN") {
      if (!merged.cityId) fieldErrors.cityId = ["Выберите город"];
      if (!merged.format) fieldErrors.format = ["Выберите формат"];
      if (!merged.capacity) fieldErrors.capacity = ["Укажите лимит участников"];
      if (merged.interestCount === 0) fieldErrors.interestIds = ["Выберите хотя бы один интерес"];
    }
    if (Object.keys(fieldErrors).length) {
      throw unprocessable(ERROR_CODES.VALIDATION_FAILED, "Проверьте заполненные поля", fieldErrors);
    }
  }

  async create(userId: string, raw: GroupInput): Promise<GroupDetails> {
    const input = this.discoveryFields(raw) as GroupInput;
    const visibility = input.visibility ?? "PRIVATE";
    const open = visibility === "OPEN";
    this.validateRules({
      drawAt: new Date(input.drawAt),
      giftAt: new Date(input.giftAt),
      timezone: input.timezone,
      visibility,
      cityId: input.cityId ?? null,
      format: input.format ?? null,
      capacity: input.capacity ?? null,
      interestCount: input.interestIds?.length ?? 0,
      corporate: input.corporate ?? false,
    });

    return this.db.transaction(async (tx) => {
      if (open) await this.assertDictionary(tx, input.cityId, input.interestIds ?? []);
      // Закрытая группа сразу открыта для приглашений: публиковать черновик не нужно.
      const group = await one<{ id: string }>(
        tx,
        `INSERT INTO groups (organizer_id, name, description, budget_minor, currency, draw_at, gift_at, timezone,
                             state, visibility, city_id, format, capacity, auto_draw, corporate)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'OPEN', $9, $10, $11, $12, $13, $14)
         RETURNING id`,
        [
          userId,
          input.name,
          input.description ?? "",
          input.budgetMinor,
          input.currency,
          input.drawAt,
          input.giftAt,
          input.timezone,
          visibility,
          open ? input.cityId : null,
          open ? input.format : null,
          open ? input.capacity : null,
          input.autoDraw ?? true,
          input.corporate ?? false,
        ],
      );
      await tx.query(`INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)`, [group!.id, userId]);
      if (open) await this.replaceInterests(tx, group!.id, input.interestIds ?? []);
      return this.getDetails(group!.id, userId, tx);
    });
  }

  private async assertDictionary(db: Queryable, cityId: string | undefined, interestIds: readonly string[]) {
    const fieldErrors: Record<string, string[]> = {};
    if (cityId && !(await one(db, `SELECT 1 FROM cities WHERE id = $1`, [cityId]))) {
      fieldErrors.cityId = ["Такого города нет в списке"];
    }
    if (interestIds.length) {
      const known = await db.query(`SELECT 1 FROM interests WHERE id = ANY($1::text[])`, [[...interestIds]]);
      if (known.length !== new Set(interestIds).size) fieldErrors.interestIds = ["Есть интересы не из списка"];
    }
    if (Object.keys(fieldErrors).length) {
      throw unprocessable(ERROR_CODES.VALIDATION_FAILED, "Проверьте заполненные поля", fieldErrors);
    }
  }

  private async replaceInterests(tx: Queryable, groupId: string, interestIds: readonly string[]) {
    await tx.query(`DELETE FROM group_interests WHERE group_id = $1`, [groupId]);
    if (interestIds.length) {
      await tx.query(
        `INSERT INTO group_interests (group_id, interest_id) SELECT $1, unnest($2::text[]) ON CONFLICT DO NOTHING`,
        [groupId, [...new Set(interestIds)]],
      );
    }
  }

  /**
   * Правила меняет организатор до жеребьёвки. Смена бюджета или дат
   * уведомляет участников и сбрасывает их отметки «Готов».
   */
  async update(groupId: string, userId: string, raw: GroupUpdate): Promise<GroupDetails> {
    const input = this.discoveryFields(raw);
    return this.db.transaction(async (tx) => {
      const current = await one<GroupRow>(tx, `SELECT ${GROUP_COLUMNS} FROM groups g WHERE g.id = $1 FOR UPDATE`, [groupId]);
      if (!current) throw notFound("Группа не найдена");
      await this.assertMember(tx, groupId, userId);
      if (current.organizer_id !== userId) throw forbidden("Правила меняет только организатор");
      if (!isOpenState(current.state)) {
        throw conflict(ERROR_CODES.GROUP_ALREADY_DRAWN, "После жеребьёвки правила не меняются");
      }

      const visibility = input.visibility ?? current.visibility;
      const open = visibility === "OPEN";
      const interestIds =
        input.interestIds ??
        (await tx.query<{ interest_id: string }>(`SELECT interest_id FROM group_interests WHERE group_id = $1`, [groupId])).map(
          (r) => r.interest_id,
        );
      const merged = {
        drawAt: input.drawAt ? new Date(input.drawAt) : new Date(current.draw_at),
        giftAt: input.giftAt ? new Date(input.giftAt) : new Date(current.gift_at),
        timezone: input.timezone ?? current.timezone,
        visibility,
        cityId: open ? (input.cityId ?? current.city_id) : null,
        format: open ? (input.format ?? current.format) : null,
        capacity: open ? (input.capacity ?? current.capacity) : null,
        interestCount: open ? interestIds.length : 0,
        corporate: current.corporate,
      };
      this.validateRules(merged);
      if (open) await this.assertDictionary(tx, merged.cityId ?? undefined, interestIds);

      if (merged.capacity !== null) {
        const { memberCount } = await this.getReadiness(tx, groupId);
        if (merged.capacity < memberCount) {
          throw unprocessable(ERROR_CODES.VALIDATION_FAILED, "Проверьте заполненные поля", {
            capacity: [`В группе уже ${memberCount} участников`],
          });
        }
      }

      const budgetMinor = input.budgetMinor ?? current.budget_minor;
      const currency = input.currency ?? current.currency;
      const termsChanged =
        budgetMinor !== current.budget_minor ||
        currency !== current.currency ||
        merged.drawAt.getTime() !== new Date(current.draw_at).getTime() ||
        merged.giftAt.getTime() !== new Date(current.gift_at).getTime();

      await tx.query(
        `UPDATE groups SET name = $2, description = $3, budget_minor = $4, currency = $5, draw_at = $6, gift_at = $7,
           timezone = $8, visibility = $9, city_id = $10, format = $11, capacity = $12, auto_draw = $13,
           draw_failed_at = NULL, updated_at = now()
         WHERE id = $1`,
        [
          groupId,
          input.name ?? current.name,
          input.description ?? current.description,
          budgetMinor,
          currency,
          merged.drawAt,
          merged.giftAt,
          merged.timezone,
          visibility,
          merged.cityId,
          merged.format,
          merged.capacity,
          input.autoDraw ?? current.auto_draw,
        ],
      );
      if (open) await this.replaceInterests(tx, groupId, interestIds);
      else await tx.query(`DELETE FROM group_interests WHERE group_id = $1`, [groupId]);

      if (termsChanged) {
        await tx.query(`UPDATE group_members SET ready_at = NULL WHERE group_id = $1`, [groupId]);
        for (const memberId of await this.getMemberIds(tx, groupId)) {
          if (memberId === userId) continue;
          await this.outbox.notify(tx, memberId, {
            type: "GROUP_RULES_CHANGED",
            title: `Организатор изменил правила группы «${input.name ?? current.name}»`,
            body: "Проверьте бюджет и даты и снова отметьте готовность.",
            link: `/groups/${groupId}`,
          });
        }
      }
      return this.getDetails(groupId, userId, tx);
    });
  }

  // --- Участие ---------------------------------------------------------------

  async setReady(groupId: string, userId: string, ready: boolean): Promise<void> {
    await this.db.transaction(async (tx) => {
      const group = await this.lockGroup(tx, groupId);
      if (!group) throw notFound("Группа не найдена");
      await this.assertMember(tx, groupId, userId);
      if (!isOpenState(group.state)) throw conflict(ERROR_CODES.GROUP_ALREADY_DRAWN, "Жеребьёвка уже прошла");
      await tx.query(
        `UPDATE group_members SET ready_at = CASE WHEN $3 THEN COALESCE(ready_at, now()) ELSE NULL END
         WHERE group_id = $1 AND user_id = $2`,
        [groupId, userId, ready],
      );
    });
  }

  /** Обычный выход — только до жеребьёвки. Организатор не выходит, а отменяет группу. */
  async leave(groupId: string, userId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const group = await this.lockGroup(tx, groupId);
      if (!group) throw notFound("Группа не найдена");
      await this.assertMember(tx, groupId, userId);
      if (!isOpenState(group.state)) {
        throw conflict(
          ERROR_CODES.GROUP_ALREADY_DRAWN,
          "Жеребьёвка уже прошла: прекратить участие можно отдельным действием с подтверждением",
        );
      }
      if (group.organizerId === userId) {
        throw conflict(ERROR_CODES.ORGANIZER_CANNOT_LEAVE, "Организатор не может выйти. Отмените группу.");
      }
      await tx.query(`DELETE FROM group_members WHERE group_id = $1 AND user_id = $2`, [groupId, userId]);
    });
  }

  /**
   * Прекращение участия после жеребьёвки (раздел 5 ТЗ). Пары не
   * переподбираются: назначения остаются, участник теряет доступ к группе,
   * назначению и чатам, вишлист удаляется. Организатор получает
   * needsAttention и уведомление без списка пар; даритель ушедшего —
   * нейтральное уведомление. Получатель ушедшего отдельно не уведомляется:
   * иначе по составу группы он вычислил бы своего Санту.
   */
  async withdraw(groupId: string, userId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const group = await this.lockGroup(tx, groupId);
      if (!group) throw notFound("Группа не найдена");
      await this.assertMember(tx, groupId, userId);
      if (isOpenState(group.state)) {
        throw conflict(ERROR_CODES.GROUP_NOT_DRAWN, "До жеребьёвки из группы можно просто выйти");
      }
      if (group.state !== "DRAWN") throw conflict(ERROR_CODES.GROUP_NOT_DRAWN, "Обмен уже завершён или отменён");
      if (group.organizerId === userId) {
        throw conflict(ERROR_CODES.ORGANIZER_CANNOT_LEAVE, "Организатор не может выйти. Завершите или отмените обмен.");
      }

      await tx.query(`UPDATE group_members SET withdrawn_at = now() WHERE group_id = $1 AND user_id = $2`, [groupId, userId]);
      await tx.query(`DELETE FROM wishlists WHERE group_id = $1 AND user_id = $2`, [groupId, userId]);
      await tx.query(`UPDATE groups SET needs_attention = true, updated_at = now() WHERE id = $1`, [groupId]);
      await this.outbox.notify(tx, group.organizerId, {
        type: "MEMBER_WITHDREW",
        title: `В группе «${group.name}» участник прекратил участие`,
        body: "Один подарок может не дойти. Обсудите с группой, завершить обмен или отменить его.",
        link: `/groups/${groupId}`,
      });
      for (const listener of this.withdrawalListeners) await listener(tx, groupId, userId, group.name);
    });
  }

  private readonly withdrawalListeners: WithdrawalListener[] = [];

  /** Exchanges подписывается, чтобы предупредить дарителя ушедшего, — без цикла модулей. */
  onWithdrawn(listener: WithdrawalListener) {
    this.withdrawalListeners.push(listener);
  }

  /** Добавление участника под блокировкой группы: по приглашению или по принятой заявке. */
  async addMember(tx: Queryable, group: GroupRecord, userId: string): Promise<"added" | "already"> {
    const existing = await one(tx, `SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2`, [group.id, userId]);
    if (existing) return "already";
    if (!isOpenState(group.state)) throw conflict(ERROR_CODES.GROUP_NOT_OPEN, "В группе уже прошла жеребьёвка");
    const { memberCount } = await this.getReadiness(tx, group.id);
    const max = memberLimit(group.corporate);
    const limit = Math.min(max, group.capacity ?? max);
    if (memberCount >= limit) throw conflict(ERROR_CODES.GROUP_FULL, "В группе больше нет мест");
    await tx.query(`INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)`, [group.id, userId]);
    return "added";
  }

  async cancel(groupId: string, userId: string, reason: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const group = await this.lockGroup(tx, groupId);
      if (!group) throw notFound("Группа не найдена");
      await this.assertMember(tx, groupId, userId);
      if (group.organizerId !== userId) throw forbidden("Отменить обмен может только организатор");
      if (group.state !== "OPEN" && group.state !== "DRAFT" && group.state !== "DRAWN") {
        throw conflict(ERROR_CODES.GROUP_NOT_OPEN, "Обмен уже завершён или отменён");
      }
      await this.cancelInTx(tx, group, reason || null);
      for (const memberId of await this.getMemberIds(tx, groupId)) {
        if (memberId === userId) continue;
        await this.outbox.notify(tx, memberId, {
          type: "GROUP_CANCELLED",
          title: `Обмен в группе «${group.name}» отменён`,
          body: reason || null,
          link: `/groups/${groupId}`,
        });
      }
    });
  }

  private async cancelInTx(tx: Queryable, group: GroupRecord, reason: string | null) {
    await tx.query(
      `UPDATE groups SET state = 'CANCELLED', cancelled_at = now(), cancel_reason = $2, updated_at = now() WHERE id = $1`,
      [group.id, reason],
    );
    await this.closeEnrollment(tx, group.id);
  }

  // --- Удаление аккаунта ----------------------------------------------------

  /**
   * До жеребьёвки человек просто покидает группу. После — остаётся в
   * зафиксированном составе обезличенным, группа помечается needsAttention.
   * Роль организатора переходит самому раннему активному участнику: это не
   * меняет пар и не даёт к ним доступа.
   */
  async onAccountDeleted(tx: Queryable, userId: string): Promise<void> {
    const groups = await tx.query<{ id: string }>(
      `SELECT g.id FROM groups g JOIN group_members m ON m.group_id = g.id AND m.user_id = $1 ORDER BY g.id`,
      [userId],
    );
    for (const { id } of groups) {
      const group = await this.lockGroup(tx, id);
      if (!group) continue;
      const others = (await this.getMemberIds(tx, id)).filter((m) => m !== userId);
      const activeOthers: string[] = [];
      for (const memberId of others) if (await this.users.getEmailTarget(memberId, tx)) activeOthers.push(memberId);

      if (isOpenState(group.state)) {
        if (group.organizerId === userId) {
          if (activeOthers.length === 0) {
            await this.cancelInTx(tx, group, "Организатор удалил аккаунт");
          } else {
            await this.transferOrganizer(tx, group, activeOthers[0]!);
          }
        }
        await tx.query(`DELETE FROM group_members WHERE group_id = $1 AND user_id = $2`, [id, userId]);
        continue;
      }

      // Вишлист — личные данные: удаляем, а членство оставляем ради целостности назначений.
      await tx.query(`DELETE FROM wishlists WHERE group_id = $1 AND user_id = $2`, [id, userId]);
      if (group.state !== "DRAWN") continue;
      await tx.query(`UPDATE groups SET needs_attention = true, updated_at = now() WHERE id = $1`, [id]);
      let organizerId = group.organizerId;
      if (organizerId === userId && activeOthers[0]) {
        organizerId = activeOthers[0];
        await this.transferOrganizer(tx, group, organizerId);
      }
      if (organizerId !== userId) {
        await this.outbox.notify(tx, organizerId, {
          type: "MEMBER_DELETED",
          title: `В группе «${group.name}» участник удалил аккаунт`,
          body: "Один подарок может не дойти. Обсудите с группой, завершить обмен или отменить его.",
          link: `/groups/${id}`,
        });
      }
    }
    await tx.query(`DELETE FROM join_requests WHERE user_id = $1`, [userId]);
  }

  private async transferOrganizer(tx: Queryable, group: GroupRecord, newOrganizerId: string) {
    await tx.query(`UPDATE groups SET organizer_id = $2, updated_at = now() WHERE id = $1`, [group.id, newOrganizerId]);
    await this.outbox.notify(tx, newOrganizerId, {
      type: "ORGANIZER_TRANSFERRED",
      title: `Теперь вы организатор группы «${group.name}»`,
      body: "Прежний организатор удалил аккаунт.",
      link: `/groups/${group.id}`,
    });
  }

  // --- Задания worker -------------------------------------------------------

  /** Завершение по giftAt. Возвращает число завершённых групп. */
  async completeDueGroups(): Promise<number> {
    return this.db.transaction(async (tx) => {
      const groups = await tx.query<{ id: string; name: string }>(
        `UPDATE groups SET state = 'COMPLETED', completed_at = now(), updated_at = now()
         WHERE state = 'DRAWN' AND gift_at <= now()
         RETURNING id, name`,
      );
      for (const group of groups) {
        for (const memberId of await this.getMemberIds(tx, group.id)) {
          await this.outbox.notify(tx, memberId, {
            type: "GROUP_COMPLETED",
            title: `Обмен в группе «${group.name}» завершён`,
            body: "Теперь можно раскрыть, кому вы дарили, — если захотите.",
            link: `/groups/${group.id}`,
          });
        }
      }
      return groups.length;
    });
  }

  /**
   * Напоминание за сутки до вручения. Уникальный ключ события не даёт
   * отправить его дважды; если жеребьёвка прошла позже — напомним сразу, один раз.
   */
  async scheduleReminders(): Promise<number> {
    return this.db.transaction(async (tx) => {
      const rows = await tx.query<{ group_id: string; user_id: string; name: string }>(
        `SELECT g.id AS group_id, m.user_id, g.name FROM groups g JOIN group_members m ON m.group_id = g.id AND m.withdrawn_at IS NULL
         WHERE g.state = 'DRAWN' AND g.gift_at > now() AND g.gift_at <= now() + interval '24 hours'`,
      );
      for (const row of rows) {
        await this.outbox.enqueue(tx, {
          type: "GIFT_REMINDER",
          userId: row.user_id,
          payload: { groupId: row.group_id, groupName: row.name },
          dedupeKey: `reminder:${row.group_id}:${row.user_id}`,
        });
      }
      return rows.length;
    });
  }
}
