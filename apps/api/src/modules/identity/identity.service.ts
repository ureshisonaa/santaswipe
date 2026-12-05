import { Injectable } from "@nestjs/common";
import { hash, verify } from "@node-rs/argon2";
import { ERROR_CODES, type LoginInput, type RegisterInput } from "@santaswipe/contracts";
import { AppConfig } from "../../bootstrap/config";
import {
  NotificationOutbox,
  ProfileDirectory,
  UserDirectory,
  type AccountDeletionParticipant,
  type EmailTarget,
} from "../../contracts/ports";
import { hmac, randomToken } from "../../shared/crypto";
import { Database, one, pgErrorCode, UNIQUE_VIOLATION, type Queryable } from "../../shared/db";
import { AppError, notFound, unprocessable } from "../../shared/errors";
import type { AuthUser } from "../../shared/request";

export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

// Параметры Argon2id по рекомендации OWASP: 19 МиБ памяти, 2 прохода.
// Алгоритм по умолчанию в @node-rs/argon2 — Argon2id.
const ARGON2_OPTIONS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export interface NewSession {
  token: string;
  expiresAt: Date;
}

@Injectable()
export class IdentityService extends UserDirectory implements AccountDeletionParticipant {
  // Хеш-приманка: при входе с несуществующей почтой тратим то же время на
  // проверку, чтобы по задержке ответа нельзя было узнать, есть ли аккаунт.
  private dummyHash: Promise<string> | null = null;

  constructor(
    private readonly db: Database,
    private readonly config: AppConfig,
    private readonly profiles: ProfileDirectory,
    private readonly outbox: NotificationOutbox,
  ) {
    super();
  }

  private tokenHash(token: string): string {
    return hmac(this.config.env.SESSION_SECRET, token);
  }

  async register(input: RegisterInput): Promise<{ userId: string; session: NewSession }> {
    const email = normalizeEmail(input.email);
    const passwordHash = await hash(input.password, ARGON2_OPTIONS);
    try {
      return await this.db.transaction(async (tx) => {
        const user = await one<{ id: string }>(
          tx,
          `INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id`,
          [email, passwordHash],
        );
        await this.profiles.createProfile(tx, user!.id, input.name.trim());
        const session = await this.createSession(tx, user!.id);
        return { userId: user!.id, session };
      });
    } catch (error) {
      if (pgErrorCode(error) === UNIQUE_VIOLATION) {
        throw unprocessable(ERROR_CODES.EMAIL_TAKEN, "Аккаунт с этой почтой уже есть", {
          email: ["Аккаунт с этой почтой уже есть. Войдите в него."],
        });
      }
      throw error;
    }
  }

  async login(input: LoginInput): Promise<{ userId: string; session: NewSession }> {
    const user = await one<{ id: string; password_hash: string | null }>(
      this.db,
      `SELECT id, password_hash FROM users WHERE email = $1 AND status = 'ACTIVE'`,
      [normalizeEmail(input.email)],
    );
    const passwordHash = user?.password_hash ?? (await this.getDummyHash());
    const valid = await verify(passwordHash, input.password).catch(() => false);
    if (!user || !valid) {
      throw new AppError(401, ERROR_CODES.INVALID_CREDENTIALS, "Неверная почта или пароль");
    }
    const session = await this.createSession(this.db, user.id);
    return { userId: user.id, session };
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= hash(randomToken(), ARGON2_OPTIONS);
    return this.dummyHash;
  }

  private async createSession(db: Queryable, userId: string): Promise<NewSession> {
    const token = randomToken(32);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await db.query(`INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`, [
      userId,
      this.tokenHash(token),
      expiresAt,
    ]);
    return { token, expiresAt };
  }

  /** Пользователь по токену из cookie или null. Удалённые и отозванные сессии не проходят. */
  async authenticate(token: string): Promise<AuthUser | null> {
    const row = await one<{ session_id: string; user_id: string }>(
      this.db,
      `SELECT s.id AS session_id, s.user_id
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > now() AND u.status = 'ACTIVE'`,
      [this.tokenHash(token)],
    );
    return row ? { id: row.user_id, sessionId: row.session_id } : null;
  }

  async logout(sessionId: string): Promise<void> {
    await this.db.query(`UPDATE sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL`, [sessionId]);
  }

  async getAccount(userId: string): Promise<{ id: string; email: string; emailVerified: boolean }> {
    const row = await one<{ id: string; email: string; email_verified_at: Date | null }>(
      this.db,
      `SELECT id, email, email_verified_at FROM users WHERE id = $1 AND status = 'ACTIVE'`,
      [userId],
    );
    if (!row) throw notFound();
    return { id: row.id, email: row.email, emailVerified: row.email_verified_at !== null };
  }

  async getEmailTarget(userId: string, db: Queryable = this.db): Promise<EmailTarget | null> {
    const row = await one<{ email: string; email_verified_at: Date | null }>(
      db,
      `SELECT email, email_verified_at FROM users WHERE id = $1 AND status = 'ACTIVE'`,
      [userId],
    );
    return row ? { email: row.email, emailVerified: row.email_verified_at !== null } : null;
  }

  /** Явный запрос письма. Подтверждение не ограничивает участие в группах. */
  async requestVerification(userId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const user = await one<{ email_verified_at: Date | null }>(
        tx,
        `SELECT email_verified_at FROM users WHERE id = $1 AND status = 'ACTIVE' FOR UPDATE`,
        [userId],
      );
      if (!user || user.email_verified_at) return;
      const token = randomToken(32);
      await tx.query(`INSERT INTO email_verification_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`, [
        userId,
        this.tokenHash(token),
        new Date(Date.now() + VERIFICATION_TTL_MS),
      ]);
      // Токен лежит в outbox до отправки письма; worker затирает его после.
      await this.outbox.enqueue(tx, { type: "EMAIL_VERIFICATION", userId, payload: { token } });
    });
  }

  async verifyEmail(token: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const row = await one<{ id: string; user_id: string }>(
        tx,
        `UPDATE email_verification_tokens SET used_at = now()
         WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now()
         RETURNING id, user_id`,
        [this.tokenHash(token)],
      );
      if (!row) throw new AppError(404, ERROR_CODES.TOKEN_INVALID, "Ссылка устарела или уже использована");
      await tx.query(
        `UPDATE users SET email_verified_at = COALESCE(email_verified_at, now()) WHERE id = $1 AND status = 'ACTIVE'`,
        [row.user_id],
      );
    });
  }

  /**
   * Доступ отзывается сразу: все сессии, пароль и адрес. Строка users
   * остаётся обезличенной, чтобы история назначений не ссылалась в пустоту.
   */
  async onAccountDeleted(tx: Queryable, userId: string): Promise<void> {
    await tx.query(`UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL`, [userId]);
    await tx.query(`DELETE FROM email_verification_tokens WHERE user_id = $1`, [userId]);
    await tx.query(
      `UPDATE users SET status = 'DELETED', deleted_at = now(), password_hash = NULL, email_verified_at = NULL,
         email = 'deleted+' || id::text || '@invalid'
       WHERE id = $1`,
      [userId],
    );
  }
}
