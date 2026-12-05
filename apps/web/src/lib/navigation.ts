/**
 * Куда вернуть человека после входа. Принимаем только пути внутри сайта:
 * иначе ссылка вида /login?next=https://evil.example превращается в
 * открытый редирект.
 */
export function safeNextPath(raw: string | null | undefined, fallback = "/groups"): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/")) return fallback;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f]/.test(raw)) return fallback;
  return raw;
}

export function loginHref(next?: string): string {
  return next ? `/login?next=${encodeURIComponent(next)}` : "/login";
}

/** Ссылки из вишлиста показываем, только если это обычный http(s)-адрес. */
export function safeExternalUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}
