import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestApp, signUp, verifyEmailDirectly, type TestContext } from "./test-app";

const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();

describe("P1a выключен по умолчанию", () => {
  let ctx: TestContext;
  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(async () => {
    await ctx?.close();
  });

  it("лента, свайпы и справочники отвечают 404", async () => {
    const { client } = await signUp(ctx);
    expect((await client.get("/discovery/groups")).status).toBe(404);
    expect((await client.get("/dictionaries")).status).toBe(404);
    expect((await client.post("/swipes", { targetGroupId: crypto.randomUUID(), decision: "LIKE" })).status).toBe(404);
  });

  it("поля анкеты в профиле не принимаются", async () => {
    const { client } = await signUp(ctx);
    expect((await client.patch("/me/profile", { cityId: "almaty" })).status).toBe(422);
  });
});

describe("P1a: анкета, открытые группы и заявки", () => {
  let ctx: TestContext;
  let cities: { id: string }[];
  let interests: { id: string }[];

  beforeAll(async () => {
    ctx = await createTestApp({ groupDiscovery: true });
  });
  afterAll(async () => {
    await ctx?.close();
  });
  beforeEach(() => ctx.limiter.reset());

  async function withQuestionnaire(name?: string) {
    const user = await signUp(ctx, name);
    if (!cities) {
      const dict = await user.client.get("/dictionaries");
      expect(dict.status).toBe(200);
      cities = dict.body.cities;
      interests = dict.body.interests;
    }
    const res = await user.client.patch("/me/profile", {
      bio: "Люблю настолки",
      cityId: cities[0]!.id,
      format: "OFFLINE",
      goals: ["FRIENDS"],
      interestIds: interests.slice(0, 3).map((i) => i.id),
    });
    expect(res.status).toBe(200);
    expect(res.body.questionnaire.interestIds).toHaveLength(3);
    return user;
  }

  async function openGroup() {
    const organizer = await withQuestionnaire("Организатор");
    await verifyEmailDirectly(ctx, organizer.id);
    const res = await organizer.client.post("/groups", {
      name: "Настолки в Алматы",
      budgetMinor: 500_000,
      currency: "KZT",
      drawAt: inDays(3),
      giftAt: inDays(10),
      timezone: "Asia/Almaty",
      visibility: "OPEN",
      cityId: cities[0]!.id,
      format: "OFFLINE",
      interestIds: interests.slice(1, 4).map((i) => i.id),
      capacity: 3,
    });
    expect(res.status).toBe(201);
    return { organizer, groupId: res.body.id as string };
  }

  it("без анкеты лента недоступна", async () => {
    const { client } = await signUp(ctx);
    const res = await client.get("/discovery/groups");
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("QUESTIONNAIRE_INCOMPLETE");
  });

  it("анкета проверяет минимум интересов", async () => {
    const { client } = await signUp(ctx);
    const dict = (await client.get("/dictionaries")).body;
    const res = await client.patch("/me/profile", {
      cityId: dict.cities[0].id,
      format: "ONLINE",
      goals: ["LEISURE"],
      interestIds: [dict.interests[0].id],
    });
    expect(res.status).toBe(422);
    expect(res.body.error.fieldErrors.interestIds).toBeDefined();
  });

  it("лента показывает открытую группу с общими интересами, но не свою и не закрытую", async () => {
    const { organizer, groupId } = await openGroup();
    const viewer = await withQuestionnaire();

    const feed = await viewer.client.get("/discovery/groups");
    expect(feed.status).toBe(200);
    const card = feed.body.items.find((g: { id: string }) => g.id === groupId);
    expect(card).toMatchObject({ capacity: 3, memberCount: 1, format: "OFFLINE" });
    expect(card.sharedInterestIds.length).toBeGreaterThan(0);
    expect(JSON.stringify(card)).not.toContain(organizer.email);

    const own = await organizer.client.get("/discovery/groups");
    expect(own.body.items.some((g: { id: string }) => g.id === groupId)).toBe(false);
  });

  it("лайк создаёт заявку, пропуск — нет; организатор принимает, место кончается", async () => {
    const { organizer, groupId } = await openGroup();
    const a = await withQuestionnaire("Аружан");
    const b = await withQuestionnaire("Бахыт");
    const c = await withQuestionnaire("Санжар");

    const skip = await c.client.post("/swipes", { targetGroupId: groupId, decision: "SKIP" });
    expect(skip.body).toEqual({ decision: "SKIP", joinRequest: null });
    expect((await c.client.get("/discovery/groups")).body.items.some((g: { id: string }) => g.id === groupId)).toBe(false);

    const likeA = await a.client.post("/swipes", { targetGroupId: groupId, decision: "LIKE" });
    expect(likeA.body.joinRequest.status).toBe("PENDING");
    const again = await a.client.post("/swipes", { targetGroupId: groupId, decision: "LIKE" });
    expect(again.body.joinRequest.id).toBe(likeA.body.joinRequest.id);
    const likeB = await b.client.post("/swipes", { targetGroupId: groupId, decision: "LIKE" });

    expect((await a.client.get(`/groups/${groupId}/join-requests`)).status).toBe(404);
    const pending = await organizer.client.get(`/groups/${groupId}/join-requests`);
    expect(pending.body.items).toHaveLength(2);
    expect(pending.body.items[0].applicant).toMatchObject({ name: expect.any(String), interests: expect.any(Array) });
    expect(JSON.stringify(pending.body)).not.toMatch(/@example\.test/);

    const accept = (id: string, decision = "ACCEPT") =>
      organizer.client.post(`/groups/${groupId}/join-requests/${id}/decision`, { decision });

    expect((await accept(likeA.body.joinRequest.id)).status).toBeLessThan(300);
    expect((await accept(likeA.body.joinRequest.id)).body.error.code).toBe("JOIN_REQUEST_ALREADY_DECIDED");
    expect((await a.client.get(`/groups/${groupId}`)).status).toBe(200);

    expect((await accept(likeB.body.joinRequest.id, "REJECT")).status).toBeLessThan(300);
    const retry = await b.client.post("/swipes", { targetGroupId: groupId, decision: "LIKE" });
    expect(retry.body.error.code).toBe("JOIN_REQUEST_REJECTED");

    // Третье место занимает c по заявке, после этого группа полна.
    await ctx.db.query(`DELETE FROM swipes WHERE actor_id = $1`, [c.id]);
    const likeC = await c.client.post("/swipes", { targetGroupId: groupId, decision: "LIKE" });
    expect((await accept(likeC.body.joinRequest.id)).status).toBeLessThan(300);
    const d = await withQuestionnaire();
    const full = await d.client.post("/swipes", { targetGroupId: groupId, decision: "LIKE" });
    expect(full.body.error.code).toBe("GROUP_FULL");

    // Уведомление заявителю.
    const notes = await a.client.get("/notifications");
    expect(notes.status).toBe(200);
    expect(notes.body.items.length).toBeGreaterThan(0);
  });
});
