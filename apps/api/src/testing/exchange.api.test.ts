import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestApp, signUp, verifyEmailDirectly, type TestClient, type TestContext } from "./test-app";

let ctx: TestContext;
type User = Awaited<ReturnType<typeof signUp>>;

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
    description: "Без алкоголя",
    budgetMinor: 1_000_000,
    currency: "KZT",
    drawAt: inDays(3),
    giftAt: inDays(10),
    timezone: "Asia/Almaty",
    ...overrides,
  };
}

/** Организатор и n-1 участник в открытой группе. */
async function groupWith(n: number) {
  const organizer = await signUp(ctx, "Организатор");
  await verifyEmailDirectly(ctx, organizer.id);
  const created = await organizer.client.post("/groups", groupInput());
  expect(created.status).toBe(201);
  const groupId = created.body.id as string;
  const invite = await organizer.client.post(`/groups/${groupId}/invites`);
  expect(invite.status).toBe(201);
  const members: User[] = [organizer];
  for (let i = 1; i < n; i++) {
    const u = await signUp(ctx);
    const joined = await u.client.post("/groups/join-by-invite", { token: invite.body.token });
    expect(joined.status).toBeLessThan(300);
    members.push(u);
  }
  return { groupId, organizer, members, invite: invite.body as { token: string; code: string } };
}

async function recipientOf(groupId: string, giverId: string): Promise<string> {
  const [row] = await ctx.db.query<{ recipient_id: string }>(
    `SELECT recipient_id FROM assignments WHERE group_id = $1 AND giver_id = $2`,
    [groupId, giverId],
  );
  return row!.recipient_id;
}

async function draw(client: TestClient, groupId: string, key = crypto.randomUUID(), confirmWarnings = true) {
  return client.post(`/groups/${groupId}/draw`, { confirmWarnings }, { "idempotency-key": key });
}

describe("Группы и приглашения", () => {
  it("вступление по коду, повтор идемпотентен, посторонний получает 404", async () => {
    const { groupId, invite, organizer } = await groupWith(1);
    const u = await signUp(ctx);
    const code = invite.code.toLowerCase().replace(/(.{4})/, "$1-");
    expect((await u.client.post("/groups/join-by-invite", { code })).body.groupId).toBe(groupId);
    expect((await u.client.post("/groups/join-by-invite", { code })).body.groupId).toBe(groupId);
    const details = await organizer.client.get(`/groups/${groupId}`);
    expect(details.body.members).toHaveLength(2);

    const stranger = await signUp(ctx);
    expect((await stranger.client.get(`/groups/${groupId}`)).status).toBe(404);
  });

  it("новое приглашение отзывает старое", async () => {
    const { groupId, organizer, invite } = await groupWith(1);
    await organizer.client.post(`/groups/${groupId}/invites`);
    const u = await signUp(ctx);
    const res = await u.client.post("/groups/join-by-invite", { token: invite.token });
    expect(res.body.error.code).toBe("INVITE_INVALID");
  });

  it("готовность видна только организатору, вишлисты участников — никому", async () => {
    const { groupId, organizer, members } = await groupWith(3);
    const member = members[1]!;
    await member.client.put(`/groups/${groupId}/wishlist`, { items: [{ title: "Книга" }] });
    expect((await member.client.post(`/groups/${groupId}/ready`, { ready: true })).status).toBeLessThan(300);

    const asOrg = await organizer.client.get(`/groups/${groupId}`);
    expect(asOrg.body.members.find((m: { userId: string }) => m.userId === member.id).isReady).toBe(true);
    const asMember = await members[2]!.client.get(`/groups/${groupId}`);
    expect(asMember.body.members.every((m: object) => !("isReady" in m))).toBe(true);
    expect((await organizer.client.get(`/groups/${groupId}/wishlist`)).body.items ?? []).toHaveLength(0);
  });

  it("участник может выйти до жеребьёвки, организатор — нет", async () => {
    const { groupId, organizer, members } = await groupWith(2);
    expect((await members[1]!.client.delete(`/groups/${groupId}/members/me`)).status).toBe(204);
    const res = await organizer.client.delete(`/groups/${groupId}/members/me`);
    expect(res.body.error.code).toBe("ORGANIZER_CANNOT_LEAVE");
  });
});

describe("SS02–SS03: запреты и жеребьёвка", () => {
  it("меньше трёх участников — нельзя", async () => {
    const { groupId, organizer } = await groupWith(2);
    expect((await draw(organizer.client, groupId)).body.error.code).toBe("NOT_ENOUGH_MEMBERS");
  });

  it("без ключа идемпотентности — 400", async () => {
    const { groupId, organizer } = await groupWith(3);
    const res = await organizer.client.post(`/groups/${groupId}/draw`, { confirmWarnings: true });
    expect(res.body.error.code).toBe("IDEMPOTENCY_KEY_REQUIRED");
  });

  it("запреты: только организатор; невозможные и раскрывающие пары отклоняются", async () => {
    const { groupId, organizer, members } = await groupWith(3);
    const [a, b, c] = members.map((m) => m.id) as [string, string, string];

    const forbidden = await members[1]!.client.put(`/groups/${groupId}/exclusions`, { items: [] });
    expect(forbidden.status).toBe(403);

    // В тройке запрет a→b оставляет единственный цикл a→c→b→a: пары вычисляются.
    const reveal = await organizer.client.put(`/groups/${groupId}/exclusions`, { items: [{ giverId: a, recipientId: b }] });
    expect(reveal.body.error.code).toBe("CONSTRAINTS_REVEAL_PAIR");

    const impossible = await organizer.client.put(`/groups/${groupId}/exclusions`, {
      items: [
        { giverId: a, recipientId: b },
        { giverId: a, recipientId: c },
      ],
    });
    expect(impossible.body.error.code).toBe("DRAW_IMPOSSIBLE");
    expect((await organizer.client.get(`/groups/${groupId}/exclusions`)).body.items).toEqual([]);
  });

  it("предупреждение, подтверждение, идемпотентность и анонимность", async () => {
    const { groupId, organizer, members } = await groupWith(4);

    const warn = await draw(organizer.client, groupId, crypto.randomUUID(), false);
    expect(warn.status).toBe(409);
    expect(warn.body.error.code).toBe("DRAW_CONFIRMATION_REQUIRED");

    const key = crypto.randomUUID();
    expect((await draw(organizer.client, groupId, key)).status).toBe(204);
    expect((await draw(organizer.client, groupId, key)).status).toBe(204);
    expect((await draw(organizer.client, groupId)).body.error.code).toBe("GROUP_ALREADY_DRAWN");

    const ids = new Set(members.map((m) => m.id));
    const recipients = new Set<string>();
    for (const m of members) {
      const res = await m.client.get(`/groups/${groupId}/my-assignment`);
      expect(res.status).toBe(200);
      const rid = await recipientOf(groupId, m.id);
      expect(rid).not.toBe(m.id);
      expect(ids.has(rid)).toBe(true);
      recipients.add(rid);
      expect(res.body.outgoing.recipient).toEqual({ name: expect.any(String), avatarPreset: expect.any(String) });
      expect(res.body.incoming.santa).toBeNull();
      expect(res.body.incoming.chatHandle).not.toBe(res.body.outgoing.chatHandle);
    }
    expect(recipients.size).toBe(4);

    // Организатор видит только агрегаты.
    const progress = await organizer.client.get(`/groups/${groupId}/progress`);
    expect(progress.status).toBe(200);
    expect(JSON.stringify(progress.body)).not.toMatch(new RegExp([...ids].join("|")));
    expect((await members[1]!.client.get(`/groups/${groupId}/progress`)).status).toBe(403);

    // После жеребьёвки вступить нельзя.
    const late = await signUp(ctx);
    const inv = await organizer.client.post(`/groups/${groupId}/invites`);
    expect(inv.status).toBe(409);
    expect(late).toBeTruthy();

    // Письма о жеребьёвке не содержат имени получателя.
    await ctx.worker.tick();
    const drawMails = ctx.email.sent.filter((m) => m.subject.includes("Жеребьёвка"));
    expect(drawMails.length).toBeGreaterThanOrEqual(1);
    for (const mail of drawMails) for (const m of members) expect(mail.text).not.toContain(m.name + " ");
  });
});

describe("SS04: анонимный чат", () => {
  async function drawnGroup() {
    const g = await groupWith(3);
    expect((await draw(g.organizer.client, g.groupId)).status).toBe(204);
    const assignments = await Promise.all(
      g.members.map(async (m) => ({ user: m, a: (await m.client.get(`/groups/${g.groupId}/my-assignment`)).body })),
    );
    return { ...g, assignments };
  }

  it("сообщение доходит получателю без имени автора, повтор по clientMessageId не дублирует", async () => {
    const { groupId, assignments } = await drawnGroup();
    const giver = assignments[0]!;
    const recipientId = await recipientOf(groupId, giver.user.id);
    const recipient = assignments.find((x) => x.user.id === recipientId)!;
    const msg = { clientMessageId: "m-1", body: "Какой у тебя размер?" };

    const sent = await giver.user.client.post(`/gift-chats/${giver.a.outgoing.chatHandle}/messages`, msg);
    expect(sent.status).toBeLessThan(300);
    const again = await giver.user.client.post(`/gift-chats/${giver.a.outgoing.chatHandle}/messages`, msg);
    expect(again.body.id).toBe(sent.body.id);

    const inbox = await recipient.user.client.get(`/gift-chats/${recipient.a.incoming.chatHandle}/messages`);
    expect(inbox.status).toBe(200);
    expect(inbox.body.items).toHaveLength(1);
    expect(inbox.body.items[0]).toMatchObject({ body: msg.body, mine: false });
    expect(JSON.stringify(inbox.body)).not.toContain(giver.user.id);
    expect(JSON.stringify(inbox.body)).not.toContain(giver.user.name);

    // Чужой хэндл недоступен.
    const third = assignments.find((x) => x !== giver && x !== recipient)!;
    expect((await third.user.client.get(`/gift-chats/${giver.a.outgoing.chatHandle}/messages`)).status).toBe(404);

    // Сводка: письмо через 2+ минуты, без текста сообщения.
    await verifyEmailDirectly(ctx, recipient.user.id);
    await ctx.db.query(`UPDATE chat_digests SET due_at = now() - interval '1 minute'`);
    const before = ctx.email.sent.length;
    await ctx.worker.tick();
    const digests = ctx.email.sent.slice(before).filter((m) => m.to === recipient.user.email && m.subject === "Новые сообщения в SantaSwipe");
    expect(digests).toHaveLength(1);
    expect(digests[0]!.text).not.toContain(msg.body);

    // Блокировка закрывает канал.
    expect((await recipient.user.client.post(`/gift-chats/${recipient.a.incoming.chatHandle}/block`)).status).toBeLessThan(300);
    const blocked = await giver.user.client.post(`/gift-chats/${giver.a.outgoing.chatHandle}/messages`, {
      clientMessageId: "m-2",
      body: "Ау",
    });
    expect(blocked.body.error.code).toBe("CHANNEL_UNAVAILABLE");
  });

  it("SS05: подарок, завершение и раскрытие по согласию", async () => {
    const { groupId, organizer, assignments } = await drawnGroup();
    const giver = assignments[1]!;

    expect((await giver.user.client.post(`/groups/${groupId}/gift/bought`)).status).toBe(204);
    expect((await giver.user.client.post(`/groups/${groupId}/reveal`, { publishToGroup: true })).body.error.code).toBe(
      "REVEAL_NOT_ALLOWED",
    );
    expect((await giver.user.client.post(`/groups/${groupId}/complete`, { confirm: true })).status).toBe(403);
    expect((await organizer.client.post(`/groups/${groupId}/complete`, { confirm: true })).status).toBe(204);

    expect((await giver.user.client.post(`/groups/${groupId}/reveal`, { publishToGroup: true })).status).toBe(204);
    const recipientId = await recipientOf(groupId, giver.user.id);
    const recipient = assignments.find((x) => x.user.id === recipientId)!;
    const mine = await recipient.user.client.get(`/groups/${groupId}/my-assignment`);
    expect(mine.body.incoming.santa?.name).toBe(giver.user.name);

    const board = await organizer.client.get(`/groups/${groupId}/reveals`);
    expect(board.body.items).toHaveLength(1);

    // Завершённый обмен закрывает чат для новых сообщений.
    const closed = await giver.user.client.post(`/gift-chats/${giver.a.outgoing.chatHandle}/messages`, {
      clientMessageId: "late",
      body: "Спасибо!",
    });
    expect(closed.body.error.code).toBe("CHAT_CLOSED");
  });

  it("прекращение участия после жеребьёвки: подтверждение, без переподбора, доступ закрыт", async () => {
    const { groupId, organizer, members, assignments } = await drawnGroup();
    const leaver = assignments.find((x) => x.user.id !== organizer.id)!;
    const giverId = (await ctx.db.query<{ giver_id: string }>(
      `SELECT giver_id FROM assignments WHERE group_id = $1 AND recipient_id = $2`,
      [groupId, leaver.user.id],
    ))[0]!.giver_id;
    const giver = assignments.find((x) => x.user.id === giverId)!;
    const pairsBefore = await ctx.db.query(`SELECT giver_id, recipient_id FROM assignments WHERE group_id = $1 ORDER BY giver_id`, [groupId]);

    // Обычный выход после жеребьёвки закрыт, подтверждение обязательно.
    expect((await leaver.user.client.delete(`/groups/${groupId}/members/me`)).body.error.code).toBe("GROUP_ALREADY_DRAWN");
    expect((await leaver.user.client.post(`/groups/${groupId}/withdraw`, {})).status).toBe(422);
    expect((await organizer.client.post(`/groups/${groupId}/withdraw`, { confirm: true })).body.error.code).toBe(
      "ORGANIZER_CANNOT_LEAVE",
    );
    expect((await leaver.user.client.post(`/groups/${groupId}/withdraw`, { confirm: true })).status).toBe(204);

    // Пары не переподбираются.
    expect(await ctx.db.query(`SELECT giver_id, recipient_id FROM assignments WHERE group_id = $1 ORDER BY giver_id`, [groupId])).toEqual(
      pairsBefore,
    );

    // Ушедший теряет доступ к группе, назначению и чатам.
    expect((await leaver.user.client.get(`/groups/${groupId}`)).status).toBe(404);
    expect((await leaver.user.client.get(`/groups/${groupId}/my-assignment`)).status).toBe(404);
    expect((await leaver.user.client.get(`/gift-chats/${leaver.a.outgoing.chatHandle}/messages`)).status).toBe(404);
    expect((await leaver.user.client.get("/groups")).body.items).toHaveLength(0);

    // Даритель ушедшего не может ему писать и получает уведомление.
    const toLeaver = await giver.user.client.post(`/gift-chats/${giver.a.outgoing.chatHandle}/messages`, {
      clientMessageId: "after-withdraw",
      body: "Привет",
    });
    expect(toLeaver.body.error.code).toBe("CHANNEL_UNAVAILABLE");
    const giverNotes = (await giver.user.client.get("/notifications")).body.items as { title: string }[];
    expect(giverNotes.some((n) => n.title.includes("прекратил участие"))).toBe(true);

    // Организатор видит needsAttention и уведомление без пар; состав уменьшился.
    const details = await organizer.client.get(`/groups/${groupId}`);
    expect(details.body.needsAttention).toBe(true);
    expect(details.body.memberCount).toBe(members.length - 1);
    expect(details.body.members.some((m: { userId: string }) => m.userId === leaver.user.id)).toBe(false);

    // Повторно — уже не участник.
    expect((await leaver.user.client.post(`/groups/${groupId}/withdraw`, { confirm: true })).status).toBe(404);
  });

  it("удаление аккаунта после жеребьёвки: сессия гаснет, организатор видит предупреждение", async () => {
    const { groupId, organizer, members } = await drawnGroup();
    const leaver = members[2]!;
    expect((await leaver.client.delete("/me")).status).toBe(204);
    expect((await leaver.client.get("/me")).status).toBe(401);
    const details = await organizer.client.get(`/groups/${groupId}`);
    expect(details.body.needsAttention).toBe(true);
    expect(JSON.stringify(details.body)).not.toContain(leaver.email);
  });
});
