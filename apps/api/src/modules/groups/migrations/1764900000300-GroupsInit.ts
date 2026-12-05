import type { MigrationInterface, QueryRunner } from "typeorm";

export class GroupsInit1764900000300 implements MigrationInterface {
  name = "GroupsInit1764900000300";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE groups (
        id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        organizer_id    uuid NOT NULL,
        name            text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 60),
        description     text NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
        -- Минимальные единицы валюты (тиын, копейки, центы), без конвертации.
        budget_minor    integer NOT NULL CHECK (budget_minor > 0),
        currency        text NOT NULL CHECK (currency IN ('KZT', 'RUB', 'USD')),
        draw_at         timestamptz NOT NULL,
        gift_at         timestamptz NOT NULL,
        timezone        text NOT NULL,
        state           text NOT NULL DEFAULT 'OPEN'
                        CHECK (state IN ('DRAFT', 'OPEN', 'DRAWN', 'COMPLETED', 'CANCELLED')),
        visibility      text NOT NULL DEFAULT 'PRIVATE' CHECK (visibility IN ('PRIVATE', 'OPEN')),
        city_id         text,
        format          text CHECK (format IN ('ONLINE', 'OFFLINE', 'BOTH')),
        capacity        integer CHECK (capacity BETWEEN 3 AND 12),
        drawn_at        timestamptz,
        completed_at    timestamptz,
        completed_by    uuid,
        cancelled_at    timestamptz,
        cancel_reason   text,
        needs_attention boolean NOT NULL DEFAULT false,
        created_at      timestamptz NOT NULL DEFAULT now(),
        updated_at      timestamptz NOT NULL DEFAULT now(),
        CHECK (draw_at < gift_at),
        -- Открытая группа без города, формата и лимита не попадёт в ленту осмысленно.
        CHECK (visibility = 'PRIVATE' OR (city_id IS NOT NULL AND format IS NOT NULL AND capacity IS NOT NULL))
      );
      CREATE INDEX groups_discovery_idx ON groups (state, visibility, city_id);
      CREATE INDEX groups_gift_at_idx ON groups (state, gift_at);

      CREATE TABLE group_interests (
        group_id    uuid NOT NULL REFERENCES groups (id) ON DELETE CASCADE,
        interest_id text NOT NULL,
        PRIMARY KEY (group_id, interest_id)
      );

      CREATE TABLE group_members (
        group_id  uuid NOT NULL REFERENCES groups (id) ON DELETE CASCADE,
        user_id   uuid NOT NULL,
        joined_at timestamptz NOT NULL DEFAULT now(),
        ready_at  timestamptz,
        PRIMARY KEY (group_id, user_id)
      );
      CREATE INDEX group_members_user_idx ON group_members (user_id);

      CREATE TABLE group_invites (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        group_id   uuid NOT NULL REFERENCES groups (id) ON DELETE CASCADE,
        -- В БД только HMAC токена и кода: показать старую ссылку повторно нельзя.
        token_hash text NOT NULL UNIQUE,
        code_hash  text NOT NULL UNIQUE,
        created_by uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz
      );
      CREATE INDEX group_invites_group_idx ON group_invites (group_id);

      CREATE TABLE join_requests (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        group_id   uuid NOT NULL REFERENCES groups (id) ON DELETE CASCADE,
        user_id    uuid NOT NULL,
        status     text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
        created_at timestamptz NOT NULL DEFAULT now(),
        decided_at timestamptz,
        decided_by uuid,
        UNIQUE (group_id, user_id)
      );
      CREATE INDEX join_requests_group_status_idx ON join_requests (group_id, status);

      CREATE TABLE wishlists (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        group_id   uuid NOT NULL,
        user_id    uuid NOT NULL,
        avoid_text text NOT NULL DEFAULT '' CHECK (char_length(avoid_text) <= 500),
        sizes      text NOT NULL DEFAULT '' CHECK (char_length(sizes) <= 300),
        updated_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (group_id, user_id),
        -- Вишлист существует только пока человек в группе.
        FOREIGN KEY (group_id, user_id) REFERENCES group_members (group_id, user_id) ON DELETE CASCADE
      );

      CREATE TABLE wishlist_items (
        id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        wishlist_id uuid NOT NULL REFERENCES wishlists (id) ON DELETE CASCADE,
        position    integer NOT NULL,
        title       text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
        comment     text NOT NULL DEFAULT '' CHECK (char_length(comment) <= 300),
        -- Только http(s). Сервер ссылку не открывает (раздел 17 ТЗ).
        url         text NOT NULL DEFAULT '' CHECK (url = '' OR url ~* '^https?://'),
        UNIQUE (wishlist_id, position)
      );
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      DROP TABLE wishlist_items; DROP TABLE wishlists; DROP TABLE join_requests; DROP TABLE group_invites;
      DROP TABLE group_members; DROP TABLE group_interests; DROP TABLE groups;
    `);
  }
}
