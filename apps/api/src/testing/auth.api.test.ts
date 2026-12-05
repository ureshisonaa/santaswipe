import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp, ORIGIN, signUp, type TestContext } from "./test-app";

let ctx: TestContext;

beforeAll(async () => {
  ctx = await createTestApp();
});
afterAll(async () => {
  await ctx?.close();
});

describe("SS01: регистрация и вход", () => {
  it("регистрация открывает сессию, GET /me отдаёт профиль без секретов", async () => {
    const { client, email } = await signUp(ctx, "Алия");
    const me = await client.get("/me");
    expect(me.status).toBe(200);
    expect(me.body).toMatchObject({ email, emailVerified: false, profile: { name: "Алия", avatarPreset: "star" } });
    expect(JSON.stringify(me.body)).not.toMatch(/password|hash|session/i);
  });

  it("пароль хранится как Argon2id, cookie сессии HttpOnly", async () => {
    const client = await ctx.client();
    const email = `argon-${Date.now()}@example.test`;
    const res = await client.post("/auth/register", { email, password: "correct horse battery", name: "Берик" });
    expect(res.status).toBe(204);
    const cookie = ([] as string[]).concat(res.headers["set-cookie"] ?? []).find((c) => c.startsWith("ss_session="));
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    const [row] = await ctx.db.query<{ password_hash: string }>(`SELECT password_hash FROM users WHERE email = $1`, [email]);
    expect(row?.password_hash.startsWith("$argon2id$")).toBe(true);
  });

  it("один аккаунт на нормализованный email", async () => {
    const { email } = await signUp(ctx);
    const other = await ctx.client();
    const res = await other.post("/auth/register", { email: `  ${email.toUpperCase()} `, password: "another password", name: "Двойник" });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
    expect(res.body.error.fieldErrors.email).toBeDefined();
  });

  it("неверный пароль — нейтральная ошибка", async () => {
    const { email } = await signUp(ctx);
    const client = await ctx.client();
    const wrong = await client.post("/auth/login", { email, password: "wrong password" });
    expect(wrong.status).toBe(401);
    expect(wrong.body.error.code).toBe("INVALID_CREDENTIALS");
    const missing = await client.post("/auth/login", { email: "nobody@example.test", password: "wrong password" });
    expect(missing.body.error.code).toBe("INVALID_CREDENTIALS");
    expect(missing.body.error.requestId).toBeTruthy();
  });

  it("вход тем же паролем и выход отзывают доступ", async () => {
    const { email } = await signUp(ctx);
    const client = await ctx.client();
    expect((await client.post("/auth/login", { email, password: "correct horse battery" })).status).toBe(204);
    expect((await client.get("/me")).status).toBe(200);
    expect((await client.post("/auth/logout")).status).toBe(204);
    expect((await client.get("/me")).status).toBe(401);
  });

  it("без сессии — 401 в едином формате ошибки", async () => {
    const client = await ctx.client();
    const res = await client.get("/groups");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: expect.objectContaining({ code: "UNAUTHENTICATED", requestId: expect.any(String) }) });
  });
});

describe("Защита изменяющих запросов", () => {
  it("POST с чужого Origin отклоняется", async () => {
    const { client } = await signUp(ctx);
    const res = await client.raw().post("/api/v1/groups").set("origin", "https://evil.example").send({});
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("CSRF_FAILED");
  });

  it("POST без заголовка x-csrf-token при наличии cookie отклоняется", async () => {
    const { client } = await signUp(ctx);
    const res = await client.raw().post("/api/v1/auth/logout").set("origin", ORIGIN).send({});
    expect(res.status).toBe(403);
  });

  it("лишние поля в теле отклоняются", async () => {
    const { client } = await signUp(ctx);
    const res = await client.patch("/me/profile", { name: "Нурлан", isAdmin: true });
    expect(res.status).toBe(422);
  });
});

describe("Подтверждение почты", () => {
  it("письмо уходит через outbox, ссылка одноразовая", async () => {
    const { client } = await signUp(ctx);
    expect((await client.post("/auth/email/request-verification")).status).toBe(204);
    await ctx.worker.tick();
    const mail = ctx.email.sent.at(-1);
    expect(mail?.subject).toBe("Подтвердите почту в SantaSwipe");
    const token = decodeURIComponent(/token=([^\s]+)/.exec(mail!.text)![1]!);

    expect((await client.post("/auth/email/verify", { token })).status).toBe(204);
    expect((await client.get("/me")).body.emailVerified).toBe(true);
    expect((await client.post("/auth/email/verify", { token })).status).toBe(404);

    // Токен не остаётся в outbox после отправки.
    const leftovers = await ctx.db.query(`SELECT 1 FROM outbox WHERE payload ? 'token'`);
    expect(leftovers).toHaveLength(0);
  });
});
