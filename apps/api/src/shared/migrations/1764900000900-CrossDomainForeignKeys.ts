import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Внешние ключи между доменами — отдельной миграцией после базовых таблиц
 * всех модулей (раздел 11 ТЗ). Модули пишут только свои таблицы, но БД всё
 * равно не даст сослаться на несуществующего участника.
 */
export class CrossDomainForeignKeys1764900000900 implements MigrationInterface {
  name = "CrossDomainForeignKeys1764900000900";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE profiles ADD CONSTRAINT profiles_user_fk
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;

      ALTER TABLE groups ADD CONSTRAINT groups_organizer_fk FOREIGN KEY (organizer_id) REFERENCES users (id);
      ALTER TABLE groups ADD CONSTRAINT groups_city_fk FOREIGN KEY (city_id) REFERENCES cities (id);
      ALTER TABLE group_interests ADD CONSTRAINT group_interests_interest_fk
        FOREIGN KEY (interest_id) REFERENCES interests (id);
      ALTER TABLE group_members ADD CONSTRAINT group_members_user_fk FOREIGN KEY (user_id) REFERENCES users (id);
      ALTER TABLE join_requests ADD CONSTRAINT join_requests_user_fk FOREIGN KEY (user_id) REFERENCES users (id);

      -- Запреты удаляются вместе с членством (выход до жеребьёвки).
      ALTER TABLE exclusions ADD CONSTRAINT exclusions_giver_fk
        FOREIGN KEY (group_id, giver_id) REFERENCES group_members (group_id, user_id) ON DELETE CASCADE;
      ALTER TABLE exclusions ADD CONSTRAINT exclusions_recipient_fk
        FOREIGN KEY (group_id, recipient_id) REFERENCES group_members (group_id, user_id) ON DELETE CASCADE;

      -- Назначения ссылаются на зафиксированный состав: удалить участника
      -- с назначением нельзя, только обезличить аккаунт.
      ALTER TABLE assignments ADD CONSTRAINT assignments_giver_fk
        FOREIGN KEY (group_id, giver_id) REFERENCES group_members (group_id, user_id);
      ALTER TABLE assignments ADD CONSTRAINT assignments_recipient_fk
        FOREIGN KEY (group_id, recipient_id) REFERENCES group_members (group_id, user_id);

      ALTER TABLE gift_threads ADD CONSTRAINT gift_threads_assignment_fk
        FOREIGN KEY (assignment_id) REFERENCES assignments (id) ON DELETE CASCADE;
      ALTER TABLE gift_messages ADD CONSTRAINT gift_messages_assignment_fk
        FOREIGN KEY (assignment_id) REFERENCES assignments (id) ON DELETE CASCADE;
      ALTER TABLE chat_digests ADD CONSTRAINT chat_digests_assignment_fk
        FOREIGN KEY (assignment_id) REFERENCES assignments (id) ON DELETE CASCADE;

      ALTER TABLE notifications ADD CONSTRAINT notifications_user_fk
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;

      ALTER TABLE swipes ADD CONSTRAINT swipes_actor_fk FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE CASCADE;
      ALTER TABLE swipes ADD CONSTRAINT swipes_target_user_fk
        FOREIGN KEY (target_user_id) REFERENCES users (id) ON DELETE CASCADE;
      ALTER TABLE swipes ADD CONSTRAINT swipes_target_group_fk
        FOREIGN KEY (target_group_id) REFERENCES groups (id) ON DELETE CASCADE;
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE swipes DROP CONSTRAINT swipes_target_group_fk, DROP CONSTRAINT swipes_target_user_fk,
        DROP CONSTRAINT swipes_actor_fk;
      ALTER TABLE notifications DROP CONSTRAINT notifications_user_fk;
      ALTER TABLE chat_digests DROP CONSTRAINT chat_digests_assignment_fk;
      ALTER TABLE gift_messages DROP CONSTRAINT gift_messages_assignment_fk;
      ALTER TABLE gift_threads DROP CONSTRAINT gift_threads_assignment_fk;
      ALTER TABLE assignments DROP CONSTRAINT assignments_recipient_fk, DROP CONSTRAINT assignments_giver_fk;
      ALTER TABLE exclusions DROP CONSTRAINT exclusions_recipient_fk, DROP CONSTRAINT exclusions_giver_fk;
      ALTER TABLE join_requests DROP CONSTRAINT join_requests_user_fk;
      ALTER TABLE group_members DROP CONSTRAINT group_members_user_fk;
      ALTER TABLE group_interests DROP CONSTRAINT group_interests_interest_fk;
      ALTER TABLE groups DROP CONSTRAINT groups_city_fk, DROP CONSTRAINT groups_organizer_fk;
      ALTER TABLE profiles DROP CONSTRAINT profiles_user_fk;
    `);
  }
}
