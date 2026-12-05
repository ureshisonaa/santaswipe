import { Injectable } from "@nestjs/common";
import { rateLimited } from "./errors";

/**
 * Лимиты в памяти процесса: по ТЗ API работает одним экземпляром и без Redis.
 * Окно фиксированное — для защиты входа и приглашений этого достаточно.
 */
@Injectable()
export class RateLimiter {
  private readonly windows = new Map<string, { count: number; resetAt: number }>();
  private lastSweep = Date.now();

  hit(key: string, limit: number, windowMs: number, now = Date.now()): void {
    this.sweep(now);
    const current = this.windows.get(key);
    if (!current || current.resetAt <= now) {
      this.windows.set(key, { count: 1, resetAt: now + windowMs });
      return;
    }
    current.count += 1;
    if (current.count > limit) throw rateLimited();
  }

  reset(): void {
    this.windows.clear();
  }

  private sweep(now: number) {
    if (now - this.lastSweep < 60_000) return;
    this.lastSweep = now;
    for (const [key, value] of this.windows) if (value.resetAt <= now) this.windows.delete(key);
  }
}
