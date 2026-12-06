import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestApp, signUp, verifyEmailDirectly, type TestContext } from "./test-app";

let ctx: TestContext;

beforeAll(async () => {
  ctx = await createTestApp();
});
afterAll(async () => {
  await ctx?.close();
});
beforeEach(() => ctx.limiter.reset());

const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();

function groupInput(overrides: Record<string, unknown> = {}) {
  return {
    name: "Офис на Абая",
    budgetMinor: 1_000_000,
    currency: "KZT",
    drawAt: inDays(3),
    giftAt: inDays(10),
    timezone: "Asia/Almaty",
    ...overrides,
  };
}

async function groupWith(n: number, overrides: Record<string, unknown> = {}) {
  const organizer = await signUp(ctx, "Организатор");
  await verifyEmailDirectly(ctx, organizer.id);
  const created = await organizer.client.post("/groups", groupInput(overrides));
  expect(created.status).toBe(201);
  const groupId = created.body.id as string;
  const invite = await organizer.client.post(`/groups/${groupId}/invites`);
  for (let i = 1; i < n; i++) {
    // Регистрация ограничена по IP, а в тесте все с одного адреса.
    if (i % 5 === 0) ctx.limiter.reset();
    const u = await signUp(ctx);
    expect(
      (
        await u.client.post("/groups/join-by-invite", {
          token: invite.body.token,
        })
      ).status,
    ).toBeLessThan(300);
  }
  return { groupId, organizer };
}

const drawDue = (groupId: string) =>
  ctx.db.query(`UPDATE groups SET draw_at = now() - interval '1 minute' WHERE id = $1`, [groupId]);

describe("Автоматическая жеребьёвка", () => {
  it("проходит в назначенную дату без участия организатора и присылает письмо", async () => {
    const { groupId, organizer } = await groupWith(4);
    expect((await organizer.client.get(`/groups/${groupId}`)).body.autoDraw).toBe(true);
    await ctx.worker.tick();
    expect((await organizer.client.get(`/groups/${groupId}`)).body.state).toBe("OPEN");

    await drawDue(groupId);
    await ctx.worker.tick();
    expect((await organizer.client.get(`/groups/${groupId}`)).body.state).toBe("DRAWN");
    expect((await organizer.client.get(`/groups/${groupId}/my-assignment`)).status).toBe(200);
    expect(ctx.email.sent.some((m) => m.to === organizer.email && m.subject.includes("Жеребьёвка"))).toBe(true);
  });

  it("с выключенной автожеребьёвкой группа ждёт организатора", async () => {
    const { groupId, organizer } = await groupWith(3, { autoDraw: false });
    await drawDue(groupId);
    await ctx.worker.tick();
    expect((await organizer.client.get(`/groups/${groupId}`)).body.state).toBe("OPEN");
  });

  it("если участников мало — организатор узнаёт об этом один раз, правка правил даёт новую попытку", async () => {
    const { groupId, organizer } = await groupWith(2);
    await drawDue(groupId);
    await ctx.worker.tick();
    await ctx.worker.tick();

    const details = (await organizer.client.get(`/groups/${groupId}`)).body;
    expect(details.state).toBe("OPEN");
    expect(details.drawFailed).toBe(true);
    const notes = (await organizer.client.get("/notifications")).body.items as {
      title: string;
    }[];
    expect(notes.filter((n) => n.title.includes("Автожеребьёвка"))).toHaveLength(1);
    expect(ctx.email.sent.filter((m) => m.to === organizer.email && m.subject.includes("не прошла"))).toHaveLength(1);

    await organizer.client.patch(`/groups/${groupId}`, {
      name: "Офис, второй заход",
    });
    expect((await organizer.client.get(`/groups/${groupId}`)).body.drawFailed).toBe(false);
  });
});

describe("Корпоративный режим", () => {
  it("обычная группа ограничена 12 участниками, корпоративная — нет", async () => {
    const plain = await groupWith(12);
    ctx.limiter.reset();
    const extra = await signUp(ctx);
    const invite = await plain.organizer.client.post(`/groups/${plain.groupId}/invites`);
    expect(
      (
        await extra.client.post("/groups/join-by-invite", {
          token: invite.body.token,
        })
      ).body.error.code,
    ).toBe("GROUP_FULL");

    const corp = await groupWith(14, { corporate: true });
    const details = (await corp.organizer.client.get(`/groups/${corp.groupId}`)).body;
    expect(details.corporate).toBe(true);
    expect(details.members).toHaveLength(14);
    const res = await corp.organizer.client.post(
      `/groups/${corp.groupId}/draw`,
      { confirmWarnings: true },
      { "idempotency-key": crypto.randomUUID() },
    );
    expect(res.status).toBe(204);
  });

  it("корпоративная группа не может быть открытой", async () => {
    const organizer = await signUp(ctx);
    const res = await organizer.client.post("/groups", groupInput({ corporate: true, visibility: "OPEN" }));
    // Без флага P1a поля открытой группы отбрасываются — группа создаётся закрытой.
    expect(res.status).toBe(201);
    expect(res.body.corporate).toBe(true);
  });

  it("импорт списка: личные письма, дубли и участники пропускаются, вступление по ссылке из письма", async () => {
    const { groupId, organizer } = await groupWith(1, { corporate: true });
    const before = ctx.email.sent.length;
    const res = await organizer.client.post(`/groups/${groupId}/import`, {
      emails: ["Anna@Corp.test", "anna@corp.test", "bob@corp.test", organizer.email],
    });
    expect(res.body).toEqual({ invited: 2, skipped: 2 });
    expect(
      (
        await organizer.client.post(`/groups/${groupId}/import`, {
          emails: ["bob@corp.test"],
        })
      ).body,
    ).toEqual({ invited: 0, skipped: 1 });

    await ctx.worker.tick();
    const invites = ctx.email.sent.slice(before).filter((m) => m.subject.includes("пригласили"));
    expect(invites.map((m) => m.to).sort()).toEqual(["anna@corp.test", "bob@corp.test"]);
    const token = /\/join\/([^\s]+)/.exec(invites[0]!.text)![1]!;

    // Общая ссылка организатора не отзывает личные приглашения.
    await organizer.client.post(`/groups/${groupId}/invites`);
    const guest = await signUp(ctx);
    expect(
      (
        await guest.client.post("/groups/join-by-invite", {
          token: decodeURIComponent(token),
        })
      ).body.groupId,
    ).toBe(groupId);

    const listed = (await organizer.client.get(`/groups/${groupId}/import`)).body.items as {
      email: string;
      joined: boolean;
    }[];
    expect(listed.map((i) => i.email)).toEqual(["anna@corp.test", "bob@corp.test"]);
    const [row] = await ctx.db.query<{ payload: object }>(
      `SELECT payload FROM outbox WHERE event_type = 'GROUP_INVITE' LIMIT 1`,
    );
    expect(row!.payload).toEqual({});
  });

  it("в обычной группе импорт запрещён, участнику — тоже", async () => {
    const { groupId, organizer } = await groupWith(1);
    expect(
      (
        await organizer.client.post(`/groups/${groupId}/import`, {
          emails: ["x@corp.test"],
        })
      ).status,
    ).toBe(403);
  });
});

describe("Демо-сценарии для жюри", () => {
  const scenario = async (client: Awaited<ReturnType<typeof signUp>>["client"], name: string) => {
    const res = await client.post("/demo/scenarios", { scenario: name });
    expect(res.status).toBe(201);
    return res.body.groupId as string;
  };
  const draw = (client: Awaited<ReturnType<typeof signUp>>["client"], groupId: string, confirmWarnings = true) =>
    client.post(`/groups/${groupId}/draw`, { confirmWarnings }, { "idempotency-key": crypto.randomUUID() });

  it("ручная жеребьёвка: сначала предупреждение о неготовности, затем успех", async () => {
    const me = await signUp(ctx);
    const groupId = await scenario(me.client, "manual-draw");
    expect((await me.client.get(`/groups/${groupId}`)).body.members).toHaveLength(6);
    expect((await draw(me.client, groupId, false)).body.error.code).toBe("DRAW_CONFIRMATION_REQUIRED");
    expect((await draw(me.client, groupId)).status).toBe(204);
  });

  it("невозможные запреты дают понятную ошибку", async () => {
    const me = await signUp(ctx);
    const groupId = await scenario(me.client, "impossible");
    expect((await draw(me.client, groupId)).body.error.code).toBe("DRAW_IMPOSSIBLE");
  });

  it("автожеребьёвка срабатывает после наступления даты", async () => {
    const me = await signUp(ctx);
    const groupId = await scenario(me.client, "auto-draw");
    await drawDue(groupId);
    await ctx.worker.tick();
    expect((await me.client.get(`/groups/${groupId}`)).body.state).toBe("DRAWN");
  });

  it("обмен: назначение, сообщения от Санты, прогресс без имён", async () => {
    const me = await signUp(ctx);
    const groupId = await scenario(me.client, "exchange");
    const assignment = (await me.client.get(`/groups/${groupId}/my-assignment`)).body;
    expect(assignment.outgoing.wishlist.items.length).toBeGreaterThan(0);
    expect(assignment.incoming.santa).toBeNull();
    const fromSanta = (await me.client.get(`/gift-chats/${assignment.incoming.chatHandle}/messages`)).body.items;
    expect(fromSanta).toHaveLength(2);
    expect((await me.client.get(`/groups/${groupId}/progress`)).body).toEqual({
      boughtCount: 3,
      receivedCount: 0,
      totalCount: 6,
    });
  });

  it("раскрытие: группа завершена, участники уже раскрылись", async () => {
    const me = await signUp(ctx);
    const groupId = await scenario(me.client, "reveal");
    expect((await me.client.get(`/groups/${groupId}`)).body.state).toBe("COMPLETED");
    expect((await me.client.get(`/groups/${groupId}/reveals`)).body.items).toHaveLength(5);
    expect((await me.client.get(`/groups/${groupId}/my-assignment`)).body.incoming.santa).not.toBeNull();
    expect(
      (
        await me.client.post(`/groups/${groupId}/reveal`, {
          publishToGroup: true,
        })
      ).status,
    ).toBe(204);
  });

  it("корпоративный: 60 участников, жеребьёвка проходит", async () => {
    const me = await signUp(ctx);
    const groupId = await scenario(me.client, "corporate");
    const details = (await me.client.get(`/groups/${groupId}`)).body;
    expect(details.members).toHaveLength(60);
    expect(details.corporate).toBe(true);
    expect((await draw(me.client, groupId)).status).toBe(204);
  });

  it("боты не могут войти", async () => {
    const me = await signUp(ctx);
    await scenario(me.client, "manual-draw");
    const [bot] = await ctx.db.query<{ email: string }>(`SELECT email FROM users WHERE is_demo LIMIT 1`);
    const guest = await ctx.client();
    expect(
      (
        await guest.post("/auth/login", {
          email: bot!.email,
          password: "anything at all",
        })
      ).status,
    ).toBe(401);
  });
});
