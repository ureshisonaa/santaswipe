import type { INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import cookieParser from "cookie-parser";
import { AppExceptionFilter } from "../shared/exception.filter";
import type { Database } from "../shared/db";
import { csrfProtection, requestContext } from "../shared/http.middleware";
import { AppModule } from "./app.module";
import type { AppConfig } from "./config";

export const API_PREFIX = "api/v1";

/** Общая настройка HTTP для сервера и API-тестов. */
export function configureApp(app: INestApplication, config: AppConfig): INestApplication {
  const express = app as NestExpressApplication;
  // За Caddy: req.ip — адрес клиента, а не прокси (нужно лимитам).
  express.set("trust proxy", config.env.TRUST_PROXY);
  express.useBodyParser("json", { limit: "100kb" });
  app.use(cookieParser());
  app.use(requestContext);
  app.use(csrfProtection(config));
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalFilters(new AppExceptionFilter());
  return app;
}

export async function createApp(config: AppConfig, database: Database): Promise<INestApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.create({ config, database }), {
    logger: ["log", "warn", "error"],
    bodyParser: false,
  });
  configureApp(app, config);
  // SIGTERM от оркестратора: Nest закрывает HTTP и базу (CoreModule).
  app.enableShutdownHooks();
  return app;
}
