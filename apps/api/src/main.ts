import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { AppConfig } from "./bootstrap/config";
import { createApp } from "./bootstrap/create-app";
import { createDataSource } from "./bootstrap/data-source";
import { TypeOrmDatabase } from "./shared/typeorm-database";

async function main() {
  const config = new AppConfig(process.env);
  const dataSource = createDataSource(config.env.DATABASE_URL);
  await dataSource.initialize();
  const app = await createApp(config, new TypeOrmDatabase(dataSource));
  await app.listen(config.env.PORT);
  new Logger("bootstrap").log(`API слушает порт ${config.env.PORT}, флаги: ${JSON.stringify(config.features)}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
