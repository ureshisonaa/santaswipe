import "reflect-metadata";
import { Logger, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppConfig } from "./bootstrap/config";
import { createDataSource } from "./bootstrap/data-source";
import { OutboxModule } from "./modules/notifications/outbox.module";
import { WorkerJobs, WorkerModule } from "./modules/notifications/worker/worker.module";
import { CoreModule } from "./shared/core.module";
import { TypeOrmDatabase } from "./shared/typeorm-database";

const TICK_MS = 60_000;

/**
 * Worker — тот же проект, отдельная команда (`pnpm start:worker`). Раз в
 * минуту: автожеребьёвка, завершение по giftAt, напоминания, outbox и дайджесты чатов.
 */
async function main() {
  const config = new AppConfig(process.env);
  const dataSource = createDataSource(config.env.DATABASE_URL);
  await dataSource.initialize();

  @Module({ imports: [CoreModule.forRoot({ config, database: new TypeOrmDatabase(dataSource) }), OutboxModule, WorkerModule] })
  class WorkerRootModule {}

  const app = await NestFactory.createApplicationContext(WorkerRootModule, { logger: ["log", "warn", "error"] });
  app.enableShutdownHooks();
  const jobs = app.get(WorkerJobs);
  const logger = new Logger("worker");
  logger.log("Worker запущен");

  let stopping = false;
  let running: Promise<void> = Promise.resolve();
  const loop = async () => {
    while (!stopping) {
      running = jobs.tick();
      await running;
      await new Promise((resolve) => setTimeout(resolve, TICK_MS));
    }
  };
  const stop = async () => {
    if (stopping) return;
    stopping = true;
    await running; // дать текущему проходу закончиться
    await app.close();
    process.exit(0);
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
  await loop();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
