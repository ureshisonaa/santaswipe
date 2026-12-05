import { z } from "zod";

const flag = z
  .enum(["0", "1", "true", "false"])
  .optional()
  .transform((v) => v === "1" || v === "true");

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    DATABASE_URL: z.string().min(1, "DATABASE_URL обязателен"),
    APP_ORIGIN: z.url(),
    // Ключ HMAC для хешей сессий и приглашений: утечка одной БД не позволяет
    // подобрать токен по хешу.
    SESSION_SECRET: z.string().min(32, "SESSION_SECRET — минимум 32 символа"),
    EMAIL_TRANSPORT: z.enum(["resend", "mailpit", "log"]).default("log"),
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().default("SantaSwipe <no-reply@santaswipe.local>"),
    MAILPIT_URL: z.url().default("http://localhost:8025"),
    COOKIE_SECURE: z.enum(["0", "1", "true", "false"]).optional(),
    TRUST_PROXY: z.coerce.number().int().min(0).default(1),
    FEATURE_GROUP_DISCOVERY: flag,
    FEATURE_PEOPLE_DISCOVERY: flag,
    FEATURE_AUTO_DRAW: flag,
    FEATURE_TELEGRAM: flag,
    FEATURE_UPLOADS: flag,
  })
  .superRefine((env, ctx) => {
    if (env.EMAIL_TRANSPORT === "resend" && !env.RESEND_API_KEY) {
      ctx.addIssue({ code: "custom", path: ["RESEND_API_KEY"], message: "нужен при EMAIL_TRANSPORT=resend" });
    }
  });

export type Env = z.infer<typeof envSchema>;

export class AppConfig {
  readonly env: Env;
  readonly origin: string;
  readonly cookieSecure: boolean;

  constructor(raw: Record<string, string | undefined>) {
    // Пустая строка в .env (KEY=) означает «не задано», а не пустое значение.
    const cleaned = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== ""));
    const parsed = envSchema.safeParse(cleaned);
    if (!parsed.success) {
      const details = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
      throw new Error(`Неверные переменные окружения: ${details}`);
    }
    this.env = parsed.data;
    this.origin = new URL(parsed.data.APP_ORIGIN).origin;
    this.cookieSecure =
      parsed.data.COOKIE_SECURE === undefined
        ? parsed.data.NODE_ENV === "production"
        : parsed.data.COOKIE_SECURE === "1" || parsed.data.COOKIE_SECURE === "true";
  }

  get features() {
    return {
      groupDiscovery: this.env.FEATURE_GROUP_DISCOVERY,
    };
  }
}
