import { DataSource } from "typeorm";
import { MIGRATIONS } from "./migrations";

export function createDataSource(url: string): DataSource {
  return new DataSource({
    type: "postgres",
    url,
    // Сущности не используются: запросы пишутся явно (см. shared/db.ts).
    entities: [],
    migrations: MIGRATIONS,
    migrationsTableName: "typeorm_migrations",
    migrationsTransactionMode: "each",
    synchronize: false,
    logging: false,
    extra: { max: 10 },
  });
}
