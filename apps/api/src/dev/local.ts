import "reflect-metadata";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ConsoleLogger, Logger } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { Test } from "@nestjs/testing";
import { AppModule } from "../bootstrap/app.module";
import { AppConfig } from "../bootstrap/config";
import { configureApp } from "../bootstrap/create-app";
import { EmailTransport, type EmailMessage } from "../modules/notifications/email/email-transport";
import { WorkerJobs, WorkerModule } from "../modules/notifications/worker/worker.module";
import { PgliteDatabase } from "./pglite-database";

/**
 * `pnpm dev:local` — API и воркер в одном процессе на встроенном Postgres
 * (PGlite), без установки базы. Данные лежат в apps/api/.data/pglite.
 * Только для разработки: одно соединение, письма печатаются в консоль.
 */

const TICK_MS = 15_000;
const DATA_DIR = resolve(process.env.LOCAL_DATA_DIR ?? ".data");
const logger = new Logger("dev:local");

/** Письма целиком в консоль, вместе со ссылками подтверждения. */
class ConsoleEmailTransport extends EmailTransport {
  async send(message: EmailMessage): Promise<void> {
    const line = "─".repeat(60);
    console.log(`\n${line}\nПисьмо для ${message.to}\nТема: ${message.subject}\n\n${message.text}\n${line}\n`);
  }
}

function devSecret(): string {
  const file = resolve(DATA_DIR, "session-secret");
  if (!existsSync(file)) writeFileSync(file, randomBytes(32).toString("hex"), { mode: 0o600 });
  return readFileSync(file, "utf8").trim();
}

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("dev:local не для production");
  mkdirSync(DATA_DIR, { recursive: true });
  const dataDir = resolve(DATA_DIR, "pglite");

  const config = new AppConfig({
    ...process.env,
    NODE_ENV: "development",
    DATABASE_URL: `pglite://${dataDir}`,
    APP_ORIGIN: process.env.APP_ORIGIN || "http://localhost:3000",
    // Секрет из .env, иначе свой на эту папку: сессии переживают перезапуск.
    SESSION_SECRET: process.env.SESSION_SECRET?.startsWith("change-me") ? devSecret() : process.env.SESSION_SECRET || devSecret(),
  });

  const db = await PgliteDatabase.create({ dataDir });
  logger.log(db.applied.length ? `Применено миграций: ${db.applied.length}` : "Схема базы актуальна");

  // Тот же граф модулей, что у сервера и воркера; письма — в консоль.
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.create({ config, database: db }), WorkerModule] })
    .overrideProvider(EmailTransport)
    .useValue(new ConsoleEmailTransport())
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({ logger: ["log", "warn", "error"], bodyParser: false });
  // @nestjs/testing по умолчанию печатает только ошибки — возвращаем обычный лог.
  app.useLogger(new ConsoleLogger({ logLevels: ["log", "warn", "error"] }));
  configureApp(app, config);
  const jobs = app.get(WorkerJobs);
  await app.listen(config.env.PORT);

  logger.log(`API: http://localhost:${config.env.PORT}/api/v1  (клиент: ${config.origin})`);
  logger.log(`Данные: ${dataDir}  · флаги: ${JSON.stringify(config.features)}`);

  let stopping = false;
  let running: Promise<void> = Promise.resolve();
  const timer = setInterval(() => {
    if (stopping) return;
    running = jobs.tick().catch((e: unknown) => logger.error(e instanceof Error ? e.message : String(e)));
  }, TICK_MS);

  const stop = async () => {
    if (stopping) return;
    stopping = true;
    clearInterval(timer);
    await running;
    await app.close(); // CoreModule закрывает базу
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
