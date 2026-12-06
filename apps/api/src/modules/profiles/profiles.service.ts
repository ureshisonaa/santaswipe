import { Injectable } from "@nestjs/common";
import {
  ERROR_CODES,
  MIN_INTERESTS,
  cleanOnboardingAnswers,
  saveOnboardingSchema,
  type OnboardingAnswers,
  type OnboardingState,
  type AvatarPresetId,
  type Dictionaries,
  type DictionaryItem,
  type MeetingFormat,
  type MeetingGoal,
  type PublicProfile,
  type Questionnaire,
} from "@santaswipe/contracts";
import { ProfileDirectory, type AccountDeletionParticipant } from "../../contracts/ports";
import { Database, one, type Queryable } from "../../shared/db";
import { unprocessable } from "../../shared/errors";

export const DEFAULT_AVATAR: AvatarPresetId = "star";
export const DELETED_NAME = "Удалённый участник";

interface ProfileRow {
  name: string;
  avatar_preset: AvatarPresetId;
  bio: string;
  city_id: string | null;
  format: MeetingFormat | null;
  goals: MeetingGoal[];
}

@Injectable()
export class ProfilesService extends ProfileDirectory implements AccountDeletionParticipant {
  constructor(private readonly db: Database) {
    super();
  }

  async createProfile(tx: Queryable, userId: string, name: string): Promise<void> {
    await tx.query(`INSERT INTO profiles (user_id, name, avatar_preset) VALUES ($1, $2, $3)`, [userId, name, DEFAULT_AVATAR]);
  }

  async getPublicProfiles(userIds: readonly string[], db: Queryable = this.db): Promise<Map<string, PublicProfile>> {
    if (userIds.length === 0) return new Map();
    const rows = await db.query<{ user_id: string; name: string; avatar_preset: AvatarPresetId }>(
      `SELECT user_id, name, avatar_preset FROM profiles WHERE user_id = ANY($1::uuid[])`,
      [[...new Set(userIds)]],
    );
    return new Map(rows.map((r) => [r.user_id, { name: r.name, avatarPreset: r.avatar_preset }]));
  }

  async getPublicProfile(userId: string, db: Queryable = this.db): Promise<PublicProfile> {
    const profile = (await this.getPublicProfiles([userId], db)).get(userId);
    return profile ?? { name: DELETED_NAME, avatarPreset: DEFAULT_AVATAR };
  }

  async updateProfile(userId: string, input: { name?: string; avatarPreset?: AvatarPresetId }): Promise<void> {
    await this.db.query(
      `UPDATE profiles SET name = COALESCE($2, name), avatar_preset = COALESCE($3, avatar_preset), updated_at = now()
       WHERE user_id = $1`,
      [userId, input.name ?? null, input.avatarPreset ?? null],
    );
  }

  async getQuestionnaire(userId: string, db: Queryable = this.db): Promise<Questionnaire> {
    const row = await one<ProfileRow>(db, `SELECT name, avatar_preset, bio, city_id, format, goals FROM profiles WHERE user_id = $1`, [userId]);
    const interests = await db.query<{ interest_id: string }>(
      `SELECT interest_id FROM profile_interests WHERE user_id = $1 ORDER BY interest_id`,
      [userId],
    );
    return {
      bio: row?.bio ?? "",
      cityId: row?.city_id ?? null,
      format: row?.format ?? null,
      goals: row?.goals ?? [],
      interestIds: interests.map((i) => i.interest_id),
    };
  }

  async getOnboarding(userId: string): Promise<OnboardingState> {
    const row = await one<{ onboarding_answers: OnboardingAnswers; onboarding_completed_at: unknown }>(this.db,
      `SELECT onboarding_answers, onboarding_completed_at FROM profiles WHERE user_id = $1`, [userId]);
    const answers = row?.onboarding_answers ?? {};
    const valid = saveOnboardingSchema.safeParse({ answers, completed: true }).success;
    return { answers, completed: Boolean(row?.onboarding_completed_at) && valid };
  }

  async saveOnboarding(userId: string, answers: OnboardingAnswers, completed: boolean): Promise<void> {
    const clean = cleanOnboardingAnswers(answers);
    await this.db.query(
      `UPDATE profiles SET onboarding_answers = $2::jsonb,
        onboarding_completed_at = CASE WHEN $3 THEN COALESCE(onboarding_completed_at, now()) ELSE NULL END,
        name = COALESCE($4, name), updated_at = now() WHERE user_id = $1`,
      [userId, JSON.stringify(clean), completed, clean.displayName ?? null],
    );
  }

  async getInterests(userIds: readonly string[], db: Queryable = this.db): Promise<Map<string, DictionaryItem[]>> {
    const result = new Map<string, DictionaryItem[]>();
    if (userIds.length === 0) return result;
    const rows = await db.query<{ user_id: string; id: string; name: string }>(
      `SELECT pi.user_id, i.id, i.name FROM profile_interests pi JOIN interests i ON i.id = pi.interest_id
       WHERE pi.user_id = ANY($1::uuid[]) ORDER BY i.name`,
      [[...new Set(userIds)]],
    );
    for (const row of rows) {
      const list = result.get(row.user_id) ?? [];
      list.push({ id: row.id, name: row.name });
      result.set(row.user_id, list);
    }
    return result;
  }

  isComplete(q: Questionnaire): boolean {
    return Boolean(q.cityId && q.format && q.goals.length > 0 && q.interestIds.length >= MIN_INTERESTS);
  }

  async saveQuestionnaire(userId: string, q: Required<Questionnaire> & { cityId: string; format: MeetingFormat }): Promise<void> {
    await this.db.transaction(async (tx) => {
      await this.assertDictionaryIds(tx, q.cityId, q.interestIds);
      await tx.query(
        `UPDATE profiles SET bio = $2, city_id = $3, format = $4, goals = $5,
           questionnaire_completed_at = COALESCE(questionnaire_completed_at, now()), updated_at = now()
         WHERE user_id = $1`,
        [userId, q.bio, q.cityId, q.format, [...new Set(q.goals)]],
      );
      await tx.query(`DELETE FROM profile_interests WHERE user_id = $1`, [userId]);
      await tx.query(
        `INSERT INTO profile_interests (user_id, interest_id) SELECT $1, unnest($2::text[]) ON CONFLICT DO NOTHING`,
        [userId, [...new Set(q.interestIds)]],
      );
    });
  }

  /** Город и интересы — только из справочника; неизвестные id отклоняются понятной ошибкой. */
  async assertDictionaryIds(db: Queryable, cityId: string | undefined, interestIds: readonly string[]): Promise<void> {
    const fieldErrors: Record<string, string[]> = {};
    if (cityId) {
      const city = await one(db, `SELECT 1 FROM cities WHERE id = $1`, [cityId]);
      if (!city) fieldErrors.cityId = ["Такого города нет в списке"];
    }
    if (interestIds.length) {
      const known = await db.query<{ id: string }>(`SELECT id FROM interests WHERE id = ANY($1::text[])`, [[...interestIds]]);
      if (known.length !== new Set(interestIds).size) fieldErrors.interestIds = ["Есть интересы не из списка"];
    }
    if (Object.keys(fieldErrors).length) {
      throw unprocessable(ERROR_CODES.VALIDATION_FAILED, "Проверьте заполненные поля", fieldErrors);
    }
  }

  async getDictionaries(): Promise<Dictionaries> {
    const [cities, interests] = await Promise.all([
      this.db.query<{ id: string; name: string }>(`SELECT id, name FROM cities ORDER BY name`),
      this.db.query<{ id: string; name: string }>(`SELECT id, name FROM interests ORDER BY name`),
    ]);
    return { cities, interests };
  }

  /** Обезличивание: имя и анкета стираются, аватар сбрасывается. */
  async onAccountDeleted(tx: Queryable, userId: string): Promise<void> {
    await tx.query(`DELETE FROM profile_interests WHERE user_id = $1`, [userId]);
    await tx.query(
      `UPDATE profiles SET name = $2, avatar_preset = $3, bio = '', city_id = NULL, format = NULL, goals = '{}',
         can_help = '', want_learn = '', is_discoverable = false, questionnaire_completed_at = NULL,
         onboarding_answers = '{}', onboarding_completed_at = NULL, updated_at = now()
       WHERE user_id = $1`,
      [userId, DELETED_NAME, DEFAULT_AVATAR],
    );
  }
}
