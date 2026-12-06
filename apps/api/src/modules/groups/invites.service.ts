import { Injectable } from "@nestjs/common";
import { ERROR_CODES, memberLimit, type ImportedInvite, type ImportResult, type Invite } from "@santaswipe/contracts";
import { AppConfig } from "../../bootstrap/config";
import { NotificationOutbox, ProfileDirectory } from "../../contracts/ports";
import { hmac, inviteCode, normalizeInviteCode, randomToken } from "../../shared/crypto";
import { Database, one, pgErrorCode, UNIQUE_VIOLATION, type Queryable } from "../../shared/db";
import { AppError, conflict, forbidden, notFound, unprocessable } from "../../shared/errors";
import { isOpenState } from "./group-record";
import { GroupsService } from "./groups.service";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class InvitesService {
  constructor(
    private readonly db: Database,
    private readonly config: AppConfig,
    private readonly groups: GroupsService,
    private readonly profiles: ProfileDirectory,
    private readonly outbox: NotificationOutbox,
  ) {}

  private hash(value: string): string {
    return hmac(this.config.env.SESSION_SECRET, value);
  }

  /**
   * Новое приглашение отзывает прежние общие: сервер хранит только хеши,
   * поэтому показать старую ссылку ещё раз всё равно нельзя. Личные
   * приглашения из импорта остаются в силе.
   */
  async create(groupId: string, userId: string): Promise<Invite> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.db.transaction(async (tx) => {
          const group = await this.groups.lockGroup(tx, groupId);
          if (!group) throw notFound("Группа не найдена");
          await this.groups.assertMember(tx, groupId, userId);
          if (group.organizerId !== userId) throw forbidden("Приглашать может только организатор");
          if (!isOpenState(group.state)) throw conflict(ERROR_CODES.GROUP_NOT_OPEN, "Жеребьёвка уже прошла");

          await tx.query(
            `UPDATE group_invites SET revoked_at = now() WHERE group_id = $1 AND revoked_at IS NULL AND invited_email IS NULL`,
            [groupId],
          );
          const token = randomToken(32);
          const code = inviteCode();
          const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
          await tx.query(
            `INSERT INTO group_invites (group_id, token_hash, code_hash, created_by, expires_at) VALUES ($1, $2, $3, $4, $5)`,
            [groupId, this.hash(token), this.hash(code), userId, expiresAt],
          );
          return { token, code, expiresAt: expiresAt.toISOString() };
        });
      } catch (error) {
        // Совпадение 8-символьного кода маловероятно, но возможно — пробуем другой.
        if (pgErrorCode(error) === UNIQUE_VIOLATION && attempt < 3) continue;
        throw error;
      }
    }
  }

  /**
   * Корпоративный режим: импорт списка адресов. Каждому — личная ссылка
   * письмом. Уже участники и уже приглашённые пропускаются, так что повторный
   * импорт того же файла безопасен.
   */
  async importEmails(groupId: string, userId: string, emails: string[]): Promise<ImportResult> {
    return this.db.transaction(async (tx) => {
      const group = await this.requireOrganizer(tx, groupId, userId, true);
      if (!group.corporate) throw forbidden("Импорт списка доступен в корпоративном режиме");

      const unique = [...new Set(emails.map((e) => e.trim().toLowerCase()))];
      const members = await tx.query<{ email: string }>(
        `SELECT u.email FROM group_members m JOIN users u ON u.id = m.user_id
         WHERE m.group_id = $1 AND m.withdrawn_at IS NULL`,
        [groupId],
      );
      const invited = await tx.query<{ invited_email: string }>(
        `SELECT invited_email FROM group_invites
         WHERE group_id = $1 AND invited_email IS NOT NULL AND revoked_at IS NULL AND expires_at > now()`,
        [groupId],
      );
      const known = new Set([...members.map((m) => m.email), ...invited.map((i) => i.invited_email)]);
      const fresh = unique.filter((email) => !known.has(email));

      const limit = memberLimit(true);
      if (members.length + invited.length + fresh.length > limit) {
        throw unprocessable(
          ERROR_CODES.GROUP_FULL,
          `В корпоративной группе не больше ${limit} участников вместе с приглашёнными`,
        );
      }

      const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
      for (const email of fresh) {
        const token = randomToken(32);
        await tx.query(
          `INSERT INTO group_invites (group_id, token_hash, code_hash, created_by, expires_at, invited_email)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [groupId, this.hash(token), this.hash(randomToken(24)), userId, expiresAt, email],
        );
        await this.outbox.enqueue(tx, {
          type: "GROUP_INVITE",
          userId: null,
          payload: { email, token, groupId },
        });
      }
      return { invited: fresh.length, skipped: emails.length - fresh.length };
    });
  }

  /** Кого пригласили импортом и кто уже вступил — только организатору. */
  async listImported(groupId: string, userId: string): Promise<{ items: ImportedInvite[] }> {
    await this.requireOrganizer(this.db, groupId, userId, false);
    const rows = await this.db.query<ImportedInvite>(
      `SELECT DISTINCT ON (i.invited_email) i.invited_email AS email,
              EXISTS (SELECT 1 FROM users u JOIN group_members m ON m.user_id = u.id AND m.group_id = i.group_id
                      WHERE u.email = i.invited_email AND m.withdrawn_at IS NULL) AS joined
       FROM group_invites i
       WHERE i.group_id = $1 AND i.invited_email IS NOT NULL
       ORDER BY i.invited_email`,
      [groupId],
    );
    return { items: rows };
  }

  private async requireOrganizer(db: Queryable, groupId: string, userId: string, lock: boolean) {
    const group = lock ? await this.groups.lockGroup(db, groupId) : await this.groups.getGroup(db, groupId);
    if (!group) throw notFound("Группа не найдена");
    await this.groups.assertMember(db, groupId, userId);
    if (group.organizerId !== userId) throw forbidden("Приглашать может только организатор");
    if (lock && !isOpenState(group.state)) throw conflict(ERROR_CODES.GROUP_NOT_OPEN, "Жеребьёвка уже прошла");
    return group;
  }

  /** Вступление по ссылке или коду. Повтор тем же человеком возвращает ту же группу. */
  async join(userId: string, input: { token: string } | { code: string }): Promise<{ groupId: string }> {
    const hash = "token" in input ? this.hash(input.token) : this.hash(normalizeInviteCode(input.code));
    return this.db.transaction(async (tx) => {
      const invite = await one<{ group_id: string; expires_at: Date; revoked_at: Date | null }>(
        tx,
        `SELECT group_id, expires_at, revoked_at FROM group_invites WHERE token_hash = $1 OR code_hash = $1`,
        [hash],
      );
      if (!invite || invite.revoked_at) {
        throw new AppError(404, ERROR_CODES.INVITE_INVALID, "Приглашение не найдено или уже не действует");
      }
      const group = await this.groups.lockGroup(tx, invite.group_id);
      if (!group) throw new AppError(404, ERROR_CODES.INVITE_INVALID, "Приглашение не найдено");

      const already = await one(tx, `SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2`, [group.id, userId]);
      if (already) return { groupId: group.id };
      if (new Date(invite.expires_at).getTime() <= Date.now()) {
        throw conflict(ERROR_CODES.INVITE_EXPIRED, "Срок приглашения истёк");
      }

      await this.groups.addMember(tx, group, userId);
      const profile = (await this.profiles.getPublicProfiles([userId], tx)).get(userId);
      await this.outbox.notify(tx, group.organizerId, {
        type: "MEMBER_JOINED",
        title: `${profile?.name ?? "Новый участник"} вступил(а) в группу «${group.name}»`,
        link: `/groups/${group.id}`,
      });
      return { groupId: group.id };
    });
  }
}
