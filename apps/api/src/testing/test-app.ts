import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../bootstrap/app.module";
import { AppConfig } from "../bootstrap/config";
import { configureApp } from "../bootstrap/create-app";
import { EmailTransport, MemoryEmailTransport } from "../modules/notifications/email/email-transport";
import { WorkerJobs, WorkerModule } from "../modules/notifications/worker/worker.module";
import { RateLimiter } from "../shared/rate-limiter";
import { PgliteDatabase } from "../dev/pglite-database";

export const ORIGIN = "http://localhost:3000";

export interface TestContext {
  app: INestApplication;
  db: PgliteDatabase;
  email: MemoryEmailTransport;
  worker: WorkerJobs;
  limiter: RateLimiter;
  client: () => Promise<TestClient>;
  close: () => Promise<void>;
}

export async function createTestApp(features: { groupDiscovery?: boolean } = {}): Promise<TestContext> {
  const db = await PgliteDatabase.create();
  const config = new AppConfig({
    NODE_ENV: "test",
    DATABASE_URL: "pglite://memory",
    APP_ORIGIN: ORIGIN,
    SESSION_SECRET: "test-secret-test-secret-test-secret-123",
    EMAIL_TRANSPORT: "log",
    FEATURE_GROUP_DISCOVERY: features.groupDiscovery ? "1" : "0",
  });
  const email = new MemoryEmailTransport();
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.create({ config, database: db }), WorkerModule],
  })
    .overrideProvider(EmailTransport)
    .useValue(email)
    .compile();

  const app = configureApp(moduleRef.createNestApplication({ bodyParser: false, logger: process.env.TEST_LOGS ? ["error"] : false }), config);
  await app.init();

  return {
    app,
    db,
    email,
    worker: app.get(WorkerJobs),
    limiter: app.get(RateLimiter),
    client: () => TestClient.create(app),
    close: () => app.close(),
  };
}

type Method = "get" | "post" | "put" | "patch" | "delete";

/**
 * Браузер в миниатюре: хранит cookie (сессия и CSRF), шлёт Origin и
 * заголовок x-csrf-token, как это делает клиент Р2.
 */
export class TestClient {
  private constructor(
    private readonly agent: ReturnType<typeof request.agent>,
    private csrf: string,
  ) {}

  static async create(app: INestApplication): Promise<TestClient> {
    const agent = request.agent(app.getHttpServer());
    const res = await agent.get("/api/v1/health");
    const cookies = ([] as string[]).concat(res.headers["set-cookie"] ?? []);
    const csrf = cookies.map((c) => /^csrf_token=([^;]+)/.exec(c)?.[1]).find(Boolean) ?? "";
    return new TestClient(agent, decodeURIComponent(csrf));
  }

  private send(method: Method, path: string, body?: unknown, headers: Record<string, string> = {}) {
    let req = this.agent[method](`/api/v1${path}`).set("origin", ORIGIN);
    if (method !== "get") req = req.set("x-csrf-token", this.csrf);
    for (const [k, v] of Object.entries(headers)) req = req.set(k, v);
    return body === undefined ? req : req.send(body as object);
  }

  get = (path: string) => this.send("get", path);
  post = (path: string, body?: unknown, headers?: Record<string, string>) => this.send("post", path, body ?? {}, headers);
  put = (path: string, body: unknown) => this.send("put", path, body);
  patch = (path: string, body: unknown) => this.send("patch", path, body);
  delete = (path: string) => this.send("delete", path);

  /** Сырой запрос без Origin и CSRF — для проверки защиты. */
  raw() {
    return this.agent;
  }
}

let counter = 0;

/** Зарегистрированный пользователь с сессией. */
export async function signUp(ctx: TestContext, name = `Участник ${++counter}`) {
  const client = await ctx.client();
  const email = `user${++counter}-${Date.now()}@example.test`;
  const res = await client.post("/auth/register", { email, password: "correct horse battery", name });
  if (res.status !== 204) throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  const me = await client.get("/me");
  return { client, email, id: me.body.id as string, name };
}

export async function verifyEmailDirectly(ctx: TestContext, userId: string) {
  await ctx.db.query(`UPDATE users SET email_verified_at = now() WHERE id = $1`, [userId]);
}
