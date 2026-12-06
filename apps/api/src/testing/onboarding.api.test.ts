import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp, signUp, type TestContext } from "./test-app";

let ctx: TestContext;
beforeAll(async () => { ctx = await createTestApp(); });
afterAll(async () => { await ctx?.close(); });
const student = {
  displayName: "Алия", age: "19–22", activity: "Учусь в университете", day: "На учёбе",
  studyField: "IT и программирование", exams: ["IELTS / TOEFL"], studentHobbies: ["Программирование", "Музыка"], studentNeeds: ["Техника и аксессуары"],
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
});
