import type { Currency } from "./api/contract";

// Во всех трёх валютах дробная часть — сотые, поэтому множитель общий.
const MINOR_PER_UNIT = 100;

export function toMinorUnits(amount: number): number {
  return Math.round(amount * MINOR_PER_UNIT);
}

export function fromMinorUnits(minor: number): number {
  return minor / MINOR_PER_UNIT;
}

export function formatMoney(minor: number, currency: Currency): string {
  const hasFraction = minor % MINOR_PER_UNIT !== 0;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    // Без narrowSymbol русская локаль пишет «KZT» вместо «₸».
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(fromMinorUnits(minor));
}

export function formatDateTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone,
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDate(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("ru-RU", { timeZone, day: "numeric", month: "long" }).format(
    new Date(iso),
  );
}

/** Время сообщения: сегодня — только часы, иначе дата и часы. */
export function formatMessageTime(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  const sameDay = date.toDateString() === now.toDateString();
  return new Intl.DateTimeFormat(
    "ru-RU",
    sameDay
      ? { hour: "2-digit", minute: "2-digit" }
      : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
  ).format(date);
}

/** Русское склонение: plural(5, ["участник", "участника", "участников"]). */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}
