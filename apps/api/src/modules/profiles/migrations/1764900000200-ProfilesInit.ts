import type { MigrationInterface, QueryRunner } from "typeorm";

const CITIES: [string, string][] = [
  ["almaty", "Алматы"],
  ["astana", "Астана"],
  ["shymkent", "Шымкент"],
  ["karaganda", "Караганда"],
  ["aktobe", "Актобе"],
  ["pavlodar", "Павлодар"],
  ["oskemen", "Усть-Каменогорск"],
  ["atyrau", "Атырау"],
  ["semey", "Семей"],
  ["kostanay", "Костанай"],
];

const INTERESTS: [string, string][] = [
  ["board-games", "Настольные игры"],
  ["hiking", "Походы"],
  ["cinema", "Кино"],
  ["books", "Книги"],
  ["music", "Музыка"],
  ["sport", "Спорт"],
  ["running", "Бег"],
  ["cooking", "Кулинария"],
  ["coffee", "Кофе"],
  ["photography", "Фотография"],
  ["programming", "Программирование"],
  ["design", "Дизайн"],
  ["startups", "Стартапы"],
  ["languages", "Иностранные языки"],
  ["travel", "Путешествия"],
  ["drawing", "Рисование"],
  ["volunteering", "Волонтёрство"],
  ["video-games", "Видеоигры"],
  ["theatre", "Театр"],
  ["dance", "Танцы"],
];

function values(rows: [string, string][]): string {
  return rows.map(([id, name]) => `('${id}', '${name}')`).join(",\n");
}

export class ProfilesInit1764900000200 implements MigrationInterface {
  name = "ProfilesInit1764900000200";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE cities (id text PRIMARY KEY, name text NOT NULL);
      CREATE TABLE interests (id text PRIMARY KEY, name text NOT NULL);

      CREATE TABLE profiles (
        user_id                    uuid PRIMARY KEY,
        name                       text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40),
        avatar_preset              text NOT NULL,
        -- Поля анкеты P1a. Город и формат NULL, пока анкета не заполнена.
        bio                        text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 500),
        city_id                    text REFERENCES cities (id),
        format                     text CHECK (format IN ('ONLINE', 'OFFLINE', 'BOTH')),
        goals                      text[] NOT NULL DEFAULT '{}',
        can_help                   text NOT NULL DEFAULT '' CHECK (char_length(can_help) <= 300),
        want_learn                 text NOT NULL DEFAULT '' CHECK (char_length(want_learn) <= 300),
        -- Участие в поиске людей (P1b) выключено, пока человек сам не включит.
        is_discoverable            boolean NOT NULL DEFAULT false,
        is_adult_confirmed         boolean NOT NULL DEFAULT false,
        questionnaire_completed_at timestamptz,
        updated_at                 timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE profile_interests (
        user_id     uuid NOT NULL REFERENCES profiles (user_id) ON DELETE CASCADE,
        interest_id text NOT NULL REFERENCES interests (id),
        PRIMARY KEY (user_id, interest_id)
      );
      CREATE INDEX profile_interests_interest_idx ON profile_interests (interest_id);

      INSERT INTO cities (id, name) VALUES ${values(CITIES)};
      INSERT INTO interests (id, name) VALUES ${values(INTERESTS)};
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE profile_interests; DROP TABLE profiles; DROP TABLE interests; DROP TABLE cities;`);
  }
}
