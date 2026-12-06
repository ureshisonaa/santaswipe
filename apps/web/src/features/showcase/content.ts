import { plural } from "@/lib/format";

// Витрина: событие и сообщения от самого сайта. Сама группа «Дарын» лежит в базе
// (миграция DarynSeed), а здесь — её краткое описание для всех пользователей.

export const DARYN_EVENT = {
  title: "Тайный Санта в СШЛИ «Дарын»",
  place: "СШЛИ «Дарын», Караганда",
  members: 53,
  giftDate: "26 декабря",
  budget: "3 000–5 000 ₸",
  description: "Школьный обмен подарками перед каникулами. Все участники уже в SantaSwipe, жеребьёвка пройдёт 20 декабря.",
};

export const membersLabel = (n: number) => `${n} ${plural(n, ["участник", "участника", "участников"])}`;

export const SITE_MESSAGES = [
  "Привет! Это SantaSwipe. Здесь появятся переписки с твоим Сантой и с тем, кому даришь ты, — анонимно до вручения.",
  `${DARYN_EVENT.title}: уже ${membersLabel(DARYN_EVENT.members)}. Вручение — ${DARYN_EVENT.giftDate}, бюджет ${DARYN_EVENT.budget}.`,
  "Совет: заполни вишлист в своей группе — так Санте будет проще выбрать подарок.",
];
