import "reflect-metadata";
import { AppConfig } from "./bootstrap/config";
import { createDataSource } from "./bootstrap/data-source";

/**
 * Запуск миграций: `pnpm migrate`. Advisory lock не даёт двум процессам
 * (например, двум деплоям подряд) применять миграции одновременно.
 */
async function main() {
  const config = new AppConfig(process.env);
  const dataSource = createDataSource(config.env.DATABASE_URL);
  await dataSource.initialize();
  const lock = dataSource.createQueryRunner();
  await lock.connect();
  try {
    await lock.query(`SELECT pg_advisory_lock(hashtext('santaswipe:migrations'))`);
    const applied = await dataSource.runMigrations({ transaction: "each" });
    console.log(`Применено миграций: ${applied.length}${applied.map((m) => `\n  ${m.name}`).join("")}`);
  } finally {
    // Ошибка снятия блокировки не должна скрыть исходную ошибку миграции:
    // Postgres всё равно снимет advisory lock при закрытии соединения.
    await lock
      .query(`SELECT pg_advisory_unlock(hashtext('santaswipe:migrations'))`)
      .catch((error: unknown) => console.warn("Не удалось снять блокировку миграций:", error));
    await lock.release();
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
