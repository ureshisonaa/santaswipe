import { Injectable } from "@nestjs/common";
import type { DemoScenario, DemoScenarioResult } from "@santaswipe/contracts";
import { NotificationOutbox } from "../../contracts/ports";
import { randomToken } from "../../shared/crypto";
import { Database, one, type Queryable } from "../../shared/db";
import { notFound } from "../../shared/errors";
import { ExchangesService } from "../exchanges/exchanges.service";
import { GroupsService } from "../groups/groups.service";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const AVATARS = ["star", "tree", "snowflake", "gift", "bell", "moon", "ornament", "mitten"] as const;
const NAMES = [
  "Айгерим",
  "Данияр",
  "Алия",
  "Тимур",
  "Мадина",
  "Ерлан",
  "Камила",
  "Арман",
  "Жанна",
  "Нурлан",
  "Дина",
  "Санжар",
];
const WISHES = [
  {
    title: "Настольная игра «Каркассон»",
    comment: "Или любая кооперативная",
    url: "https://www.wildberries.kz",
  },
  { title: "Тёплые носки с оленями", comment: "Размер 38–40", url: "" },
  {
    title: "Книга «Абай жолы»",
    comment: "Можно на русском",
    url: "https://www.meloman.kz",
  },
  { title: "Термокружка", comment: "Без логотипов", url: "" },
  {
    title: "Наушники-вкладыши",
    comment: "Любые беспроводные",
    url: "https://kaspi.kz",
  },
  { title: "Пазл на 1000 деталей", comment: "Пейзажи Казахстана", url: "" },
];

interface Scene {
  name: string;
  description: string;
  bots: number;
  drawAt: number;
  giftAt: number;
  autoDraw?: boolean;
  corporate?: boolean;
  /** Готовность и вишлист самого пользователя — чтобы показать предупреждение. */
  meReady?: boolean;
}

const SCENES: Record<DemoScenario, Scene> = {
  "manual-draw": {
    name: "Демо: ручная жеребьёвка",
    description: "Вы организатор. Пятеро уже готовы, у двоих запрет дарить друг другу. Нажмите «Провести жеребьёвку».",
    bots: 5,
    drawAt: 3 * DAY,
    giftAt: 10 * DAY,
  },
  "auto-draw": {
    name: "Демо: автоматическая жеребьёвка",
    description: "Дата жеребьёвки — через минуту. Ничего не нажимайте: сервер проведёт её сам и пришлёт письмо.",
    bots: 5,
    drawAt: 60_000,
    giftAt: 7 * DAY,
    autoDraw: true,
    meReady: true,
  },
  impossible: {
    name: "Демо: невозможные запреты",
    description:
      "Запреты не оставляют вам ни одного получателя. Запустите жеребьёвку — сервер объяснит, почему нельзя.",
    bots: 3,
    drawAt: 3 * DAY,
    giftAt: 10 * DAY,
    meReady: true,
  },
  exchange: {
    name: "Демо: обмен после жеребьёвки",
    description: "Жеребьёвка прошла. Вам написал Санта, часть подарков куплена, до вручения меньше суток.",
    bots: 5,
    drawAt: -DAY,
    giftAt: 20 * HOUR,
    meReady: true,
  },
  reveal: {
    name: "Демо: раскрытие после вручения",
    description: "День вручения прошёл. Участники раскрыли, кто кому дарил, — раскройтесь и вы.",
    bots: 5,
    drawAt: -3 * DAY,
    giftAt: -HOUR,
    meReady: true,
  },
  corporate: {
    name: "Демо: корпоративный режим",
    description: "Компания на 60 человек. Импортируйте список адресов или сразу проведите жеребьёвку.",
    bots: 59,
    drawAt: 5 * DAY,
    giftAt: 12 * DAY,
    corporate: true,
    meReady: true,
  },
};

/**
 * Демо-сценарии для показа жюри. Остальные участники — боты: без пароля и
 * подтверждённой почты, поэтому войти под ними нельзя и писем они не получают.
 * Всё остальное — настоящие группы, жеребьёвка и уведомления.
 */
@Injectable()
export class DemoService {
  constructor(
    private readonly db: Database,
    private readonly groups: GroupsService,
    private readonly exchanges: ExchangesService,
    private readonly outbox: NotificationOutbox,
  ) {}

  async create(userId: string, scenario: DemoScenario): Promise<DemoScenarioResult> {
    const scene = SCENES[scenario];
    return this.db.transaction(async (tx) => {
      const me = await one(tx, `SELECT 1 FROM users WHERE id = $1 AND status = 'ACTIVE'`, [userId]);
      if (!me) throw notFound();
      const now = Date.now();
      const group = await one<{ id: string }>(
        tx,
        `INSERT INTO groups (organizer_id, name, description, budget_minor, currency, draw_at, gift_at, timezone,
                             state, auto_draw, corporate, is_demo)
         VALUES ($1, $2, $3, 500000, 'KZT', $4, $5, 'Asia/Almaty', 'OPEN', $6, $7, true)
         RETURNING id`,
        [
          userId,
          scene.name,
          scene.description,
          new Date(now + scene.drawAt),
          new Date(now + scene.giftAt),
          scene.autoDraw ?? false,
          scene.corporate ?? false,
        ],
      );
      const groupId = group!.id;
      await tx.query(`INSERT INTO group_members (group_id, user_id, ready_at) VALUES ($1, $2, $3)`, [
        groupId,
        userId,
        scene.meReady ? new Date() : null,
      ]);
      if (scene.meReady) await this.wishlist(tx, groupId, userId, 0);

      const bots: string[] = [];
      for (let i = 0; i < scene.bots; i++) {
        const botId = await this.createBot(tx, i);
        await tx.query(`INSERT INTO group_members (group_id, user_id, ready_at) VALUES ($1, $2, now())`, [
          groupId,
          botId,
        ]);
        await this.wishlist(tx, groupId, botId, i + 1);
        bots.push(botId);
      }

      await this.stage(tx, scenario, groupId, userId, bots);
      return { groupId };
    });
  }

  private async stage(tx: Queryable, scenario: DemoScenario, groupId: string, userId: string, bots: string[]) {
    switch (scenario) {
      case "manual-draw":
        await this.exclude(tx, groupId, [
          [bots[0]!, bots[1]!],
          [bots[1]!, bots[0]!],
        ]);
        return;
      case "impossible":
        await this.exclude(
          tx,
          groupId,
          bots.map((b) => [userId, b] as [string, string]),
        );
        return;
      case "exchange":
        await this.drawNow(tx, groupId);
        await this.chatter(tx, groupId, userId);
        await tx.query(
          `UPDATE assignments SET bought_at = now() - interval '2 hours'
           WHERE group_id = $1 AND giver_id = ANY($2::uuid[])`,
          [groupId, bots.slice(0, 3)],
        );
        return;
      case "reveal":
        await this.drawNow(tx, groupId);
        await tx.query(
          `UPDATE assignments SET bought_at = now() - interval '2 days', received_at = now() - interval '30 minutes',
             revealed_at = now() - interval '20 minutes', published_at = now() - interval '20 minutes'
           WHERE group_id = $1 AND giver_id <> $2`,
          [groupId, userId],
        );
        await tx.query(
          `UPDATE assignments SET bought_at = now() - interval '2 days' WHERE group_id = $1 AND giver_id = $2`,
          [groupId, userId],
        );
        await this.groups.markCompleted(tx, groupId, null);
        return;
      default:
        return;
    }
  }

  private async createBot(tx: Queryable, index: number): Promise<string> {
    const bot = await one<{ id: string }>(tx, `INSERT INTO users (email, is_demo) VALUES ($1, true) RETURNING id`, [
      `demo-${randomToken(12).toLowerCase()}@demo.santaswipe.invalid`,
    ]);
    const name =
      NAMES[index % NAMES.length]! + (index >= NAMES.length ? ` ${Math.floor(index / NAMES.length) + 1}` : "");
    await tx.query(`INSERT INTO profiles (user_id, name, avatar_preset) VALUES ($1, $2, $3)`, [
      bot!.id,
      name,
      AVATARS[index % AVATARS.length],
    ]);
    return bot!.id;
  }

  private async wishlist(tx: Queryable, groupId: string, userId: string, seed: number) {
    const list = await one<{ id: string }>(
      tx,
      `INSERT INTO wishlists (group_id, user_id, avoid_text, sizes) VALUES ($1, $2, $3, $4) RETURNING id`,
      [groupId, userId, "Только не сладкое", seed % 2 ? "M, обувь 39" : "L, обувь 43"],
    );
    for (let i = 0; i < 2; i++) {
      const wish = WISHES[(seed + i) % WISHES.length]!;
      await tx.query(
        `INSERT INTO wishlist_items (wishlist_id, position, title, comment, url) VALUES ($1, $2, $3, $4, $5)`,
        [list!.id, i, wish.title, wish.comment, wish.url],
      );
    }
  }

  private async exclude(tx: Queryable, groupId: string, pairs: [string, string][]) {
    for (const [giver, recipient] of pairs) {
      await tx.query(`INSERT INTO exclusions (group_id, giver_id, recipient_id) VALUES ($1, $2, $3)`, [
        groupId,
        giver,
        recipient,
      ]);
    }
  }

  /** Настоящая жеребьёвка тем же кодом, что и кнопка организатора. */
  private async drawNow(tx: Queryable, groupId: string) {
    const group = await this.groups.lockGroup(tx, groupId);
    await this.exchanges.drawLocked(tx, group!, true);
  }

  /** Санта пишет пользователю, а получатель пользователя — своему Санте. Письмо-дайджест придёт как обычно. */
  private async chatter(tx: Queryable, groupId: string, userId: string) {
    const incoming = await one<{ id: string }>(
      tx,
      `SELECT id FROM assignments WHERE group_id = $1 AND recipient_id = $2`,
      [groupId, userId],
    );
    const outgoing = await one<{ id: string }>(tx, `SELECT id FROM assignments WHERE group_id = $1 AND giver_id = $2`, [
      groupId,
      userId,
    ]);
    const say = async (assignmentId: string, side: "GIVER" | "RECIPIENT", body: string) => {
      await tx.query(
        `INSERT INTO gift_messages (assignment_id, author_side, client_message_id, body) VALUES ($1, $2, $3, $4)`,
        [assignmentId, side, randomToken(12), body],
      );
    };
    await say(incoming!.id, "GIVER", "Привет! Я твой Тайный Санта 🎅 Подарок уже почти готов.");
    await say(incoming!.id, "GIVER", "Подскажи, какой цвет тебе больше нравится — синий или зелёный?");
    await say(outgoing!.id, "RECIPIENT", "Санта, спасибо, что заглянул в мой вишлист! Носки можно любые 🙂");
    await this.outbox.scheduleChatDigest(tx, {
      assignmentId: incoming!.id,
      side: "RECIPIENT",
      userId,
    });
    await this.outbox.scheduleChatDigest(tx, {
      assignmentId: outgoing!.id,
      side: "GIVER",
      userId,
    });
  }
}
