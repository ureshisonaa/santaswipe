import { Global, Module, type DynamicModule, type OnApplicationShutdown } from "@nestjs/common";
import { ModuleRef } from "@nestjs/core";
import { AppConfig } from "../bootstrap/config";
import { Database } from "./db";
import { RateLimiter } from "./rate-limiter";

/**
 * Глобальные зависимости, которые создаются снаружи: конфигурация и
 * подключение к БД. Так приложение, worker и тесты (PGlite) собираются
 * из одних модулей.
 */
@Global()
@Module({})
export class CoreModule implements OnApplicationShutdown {
  constructor(private readonly moduleRef: ModuleRef) {}

  static forRoot(options: { config: AppConfig; database: Database }): DynamicModule {
    return {
      module: CoreModule,
      providers: [
        { provide: AppConfig, useValue: options.config },
        { provide: Database, useValue: options.database },
        RateLimiter,
      ],
      exports: [AppConfig, Database, RateLimiter],
    };
  }

  async onApplicationShutdown() {
    await this.moduleRef.get(Database, { strict: false }).close();
  }
}
