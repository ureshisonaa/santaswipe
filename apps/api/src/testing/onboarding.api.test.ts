import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp, signUp, type TestContext } from "./test-app";

let ctx: TestContext;
beforeAll(async () => { ctx = await createTestApp(); });
afterAll(async () => { await ctx?.close(); });
const giftPreferences = { giftCategories: ["Книги", "Технологии и гаджеты"], giftStyle: "Практичный", giftDislikes: "Парфюм", handmade: "Нормально", giftRestrictions: ["Не хочу одежду"] };
const student = {
  displayName: "Алия", age: "19–22", city: "Караганда", activity: "Учусь в университете", day: "На учёбе",
  studyField: "IT и программирование", exams: ["IELTS / TOEFL"], studentHobbies: ["Программирование", "Музыка"], studentNeeds: ["Техника и аксессуары"],
  ...giftPreferences,
};
describe("Личная анкета после регистрации", () => {
  it("сохраняет черновик между запросами и меняет обращение", async () => {
    const { client } = await signUp(ctx);
    expect((await client.get("/me")).body.onboarding).toEqual({ answers: {}, completed: false });
    const saved = await client.put("/me/onboarding", { answers: { displayName: "Предпочитаемое имя", age: "23–27" }, completed: false });
    expect(saved.status).toBe(200);
    const me = await client.get("/me");
    expect(me.body.profile.name).toBe("Предпочитаемое имя");
    expect(me.body.onboarding).toEqual({ answers: { displayName: "Предпочитаемое имя", age: "23–27" }, completed: false });
  });
  it("нельзя завершить неполную анкету или подставить значения вне списка", async () => {
    const { client } = await signUp(ctx);
    expect((await client.put("/me/onboarding", { answers: { displayName: "Алия" }, completed: true })).status).toBe(422);
    expect((await client.put("/me/onboarding", { answers: { ...student, age: "123" }, completed: true })).status).toBe(422);
    expect((await client.put("/me/onboarding", { answers: { ...student, exams: ["ЕНТ", "Сейчас не готовлюсь"] }, completed: true })).status).toBe(422);
  });
  it("сохраняет завершённую ветку и не раскрывает ответы другому пользователю", async () => {
    const a = await signUp(ctx);
    const b = await signUp(ctx);
    expect((await a.client.put("/me/onboarding", { answers: student, completed: true })).status).toBe(200);
    expect((await a.client.get("/me")).body.onboarding).toEqual({ answers: student, completed: true });
    expect((await b.client.get("/me")).body.onboarding).toEqual({ answers: {}, completed: false });
    expect((await b.client.put("/me/onboarding", { userId: a.id, answers: student, completed: true })).status).toBe(422);
    expect((await b.client.get(`/me/onboarding/${a.id}`)).status).toBe(404);
  });
  it("при смене ветки удаляет устаревшие ответы и проверяет совмещённую ветку", async () => {
    const { client } = await signUp(ctx);
    const business = { ...student, activity: "Предприниматель / фрилансер", businessField: "IT / стартапы", businessInterests: ["Новые технологии"], businessInspiration: ["Книга"] };
    const saved = await client.put("/me/onboarding", { answers: business, completed: true });
    expect(saved.status).toBe(200);
    expect(saved.body.onboarding.answers.studentHobbies).toBeUndefined();
    expect(saved.body.onboarding.answers.studyField).toBeUndefined();
    expect((await client.put("/me/onboarding", { answers: { ...student, activity: "Работаю и учусь" }, completed: true })).status).toBe(422);
  });
  it("при удалении аккаунта очищает личные ответы", async () => {
    const { client, id } = await signUp(ctx);
    await client.put("/me/onboarding", { answers: student, completed: true });
    expect((await client.delete("/me")).status).toBe(204);
    const [row] = await ctx.db.query<{ onboarding_answers: unknown; onboarding_completed_at: unknown }>(`SELECT onboarding_answers, onboarding_completed_at FROM profiles WHERE user_id = $1`, [id]);
    expect(row).toEqual({ onboarding_answers: {}, onboarding_completed_at: null });
  });
  it("просит дополнить старую завершённую анкету, сохраняя прежние ответы", async () => {
    const { client, id } = await signUp(ctx);
    const legacy = Object.fromEntries(Object.entries(student).filter(([key]) => !(key in giftPreferences)));
    await ctx.db.query(`UPDATE profiles SET onboarding_answers = $2::jsonb, onboarding_completed_at = now() WHERE user_id = $1`, [id, JSON.stringify(legacy)]);
    expect((await client.get("/me")).body.onboarding).toEqual({ answers: legacy, completed: false });
    expect((await client.put("/me/onboarding", { answers: { ...legacy, ...giftPreferences }, completed: true })).body.onboarding.completed).toBe(true);
  });
  it("проверяет ограничения, длину свободного ответа и сохраняет уточнения только по назначению", async () => {
    const { client } = await signUp(ctx);
    expect((await client.put("/me/onboarding", { answers: { ...student, giftDislikes: " " }, completed: true })).status).toBe(422);
    expect((await client.put("/me/onboarding", { answers: { ...student, giftHobbies: "x".repeat(501) }, completed: true })).status).toBe(422);
    expect((await client.put("/me/onboarding", { answers: { ...student, giftRestrictions: ["Нет ограничений", "Не хочу одежду"] }, completed: true })).status).toBe(422);
    const saved = await client.put("/me/onboarding", { answers: { ...student, giftRestrictions: ["Аллергии или пищевые ограничения", "Другое"], restrictionDetails: "Тестовое пищевое ограничение", giftHobbies: "Собираю модели" }, completed: true });
    expect(saved.status).toBe(200);
    expect(saved.body.onboarding.answers.restrictionDetails).toBe("Тестовое пищевое ограничение");
    const cleared = await client.put("/me/onboarding", { answers: { ...saved.body.onboarding.answers, giftRestrictions: ["Нет ограничений"] }, completed: true });
    expect(cleared.body.onboarding.answers.restrictionDetails).toBeUndefined();
  });
});
