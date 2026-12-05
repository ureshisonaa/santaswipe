// Даты группы хранятся в UTC, а вводятся и показываются в её часовом поясе
// (IANA). Браузер может быть в другом поясе, поэтому <input type="datetime-local">
// нельзя просто передать в new Date().

interface WallClock {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string) {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

function wallClockAt(utcMs: number, timeZone: string): WallClock {
  const values: Partial<WallClock> = {};
  for (const part of formatterFor(timeZone).formatToParts(new Date(utcMs))) {
    if (part.type in { year: 1, month: 1, day: 1, hour: 1, minute: 1, second: 1 }) {
      values[part.type as keyof WallClock] = Number(part.value);
    }
  }
  return values as WallClock;
}

function offsetMs(utcMs: number, timeZone: string): number {
  const w = wallClockAt(utcMs, timeZone);
  const asIfUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  return asIfUtc - Math.floor(utcMs / 1000) * 1000;
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    formatterFor(timeZone);
    return true;
  } catch {
    return false;
  }
}

const INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/** "2026-12-25T18:00" в поясе группы → ISO-строка в UTC. */
export function zonedInputToUtcIso(value: string, timeZone: string): string {
  const match = INPUT_PATTERN.exec(value);
  if (!match) throw new RangeError(`Bad datetime-local value: ${value}`);
  const [, y, mo, d, h, mi] = match.map(Number) as [number, number, number, number, number, number];

  const wall = Date.UTC(y, mo - 1, d, h, mi);
  let guess = wall - offsetMs(wall, timeZone);
  // Второй проход нужен рядом с переводом часов: смещение в момент guess
  // может отличаться от смещения в момент wall.
  const corrected = offsetMs(guess, timeZone);
  if (corrected !== wall - guess) guess = wall - corrected;

  return new Date(guess).toISOString();
}

const pad = (n: number) => String(n).padStart(2, "0");

/** ISO-строка в UTC → значение для datetime-local в поясе группы. */
export function utcIsoToZonedInput(iso: string, timeZone: string): string {
  const w = wallClockAt(Date.parse(iso), timeZone);
  return `${w.year}-${pad(w.month)}-${pad(w.day)}T${pad(w.hour)}:${pad(w.minute)}`;
}

export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export const COMMON_TIME_ZONES = [
  "Asia/Almaty",
  "Asia/Aqtobe",
  "Asia/Aqtau",
  "Asia/Oral",
  "Asia/Qostanay",
  "Asia/Tashkent",
  "Asia/Bishkek",
  "Europe/Moscow",
  "Europe/Samara",
  "Asia/Yekaterinburg",
  "Asia/Novosibirsk",
  "Europe/Istanbul",
  "Asia/Dubai",
  "Europe/Berlin",
  "Europe/London",
  "America/New_York",
  "UTC",
];
