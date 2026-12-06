import type { MigrationInterface, QueryRunner } from "typeorm";
import { DARYN_GROUP_ID, DARYN_MEMBERS } from "./daryn-seed.data";

/**
 * Участники Тайного Санты СШЛИ «Дарын» (Караганда): куратор-организатор и 52
 * ученика с анкетами и вишлистами, одна корпоративная группа. Только на проде
 * (или с SEED_DARYN=1): в тестах и локальной разработке база остаётся пустой.
 */
export class DarynSeed1796539200000 implements MigrationInterface {
  name = "DarynSeed1796539200000";

  async up(q: QueryRunner): Promise<void> {
    if (process.env.NODE_ENV !== "production" && process.env.SEED_DARYN !== "1") return;
    const [organizer] = DARYN_MEMBERS;
    if (!organizer) return;

    for (const m of DARYN_MEMBERS) {
      await q.query(`INSERT INTO users (id, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`, [
        m.id,
        m.email,
        m.passwordHash,
      ]);
      await q.query(
        `INSERT INTO profiles (user_id, name, avatar_preset, city_id, onboarding_answers, onboarding_completed_at)
         VALUES ($1, $2, $3, 'karaganda', $4::jsonb, now()) ON CONFLICT DO NOTHING`,
        [m.id, m.name, m.avatar, JSON.stringify(m.answers)],
      );
    }

    await q.query(
      `INSERT INTO groups (id, organizer_id, name, description, budget_minor, currency, draw_at, gift_at, timezone,
                           state, auto_draw, corporate)
       VALUES ($1, $2, 'Тайный Санта в СШЛИ «Дарын»', $3, 500000, 'KZT', '2026-12-20T15:00:00+05:00',
               '2026-12-26T12:00:00+05:00', 'Asia/Almaty', 'OPEN', true, true)
       ON CONFLICT DO NOTHING`,
      [
        DARYN_GROUP_ID,
        organizer.id,
        "Школьный обмен подарками перед каникулами. Бюджет 3 000–5 000 ₸. Подарки вручаем 26 декабря в актовом зале.",
      ],
    );

    for (const m of DARYN_MEMBERS) {
      await q.query(
        `INSERT INTO group_members (group_id, user_id, ready_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
        [DARYN_GROUP_ID, m.id, m.ready ? new Date() : null],
      );
      const [list] = await q.query(
        `INSERT INTO wishlists (group_id, user_id, avoid_text, sizes) VALUES ($1, $2, $3, $4)
         ON CONFLICT DO NOTHING RETURNING id`,
        [DARYN_GROUP_ID, m.id, m.avoid, m.sizes],
      );
      if (!list) continue;
      for (const [position, wish] of m.wishes.entries()) {
        await q.query(`INSERT INTO wishlist_items (wishlist_id, position, title, comment) VALUES ($1, $2, $3, $4)`, [
          list.id,
          position,
          wish.title,
          wish.comment,
        ]);
      }
    }
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DELETE FROM groups WHERE id = $1`, [DARYN_GROUP_ID]);
    const ids = DARYN_MEMBERS.map((m) => m.id);
    await q.query(`DELETE FROM profiles WHERE user_id = ANY($1::uuid[])`, [ids]);
    await q.query(`DELETE FROM users WHERE id = ANY($1::uuid[])`, [ids]);
  }
}
