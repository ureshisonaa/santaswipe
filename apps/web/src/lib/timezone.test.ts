import { describe, expect, it } from "vitest";
import { isValidTimeZone, utcIsoToZonedInput, zonedInputToUtcIso } from "./timezone";

describe("zonedInputToUtcIso", () => {
  it("переводит время Алматы в UTC", () => {
    // Asia/Almaty — UTC+5 без перехода на летнее время.
    expect(zonedInputToUtcIso("2026-12-25T19:00", "Asia/Almaty")).toBe("2026-12-25T14:00:00.000Z");
  });

  it("учитывает летнее время", () => {
    expect(zonedInputToUtcIso("2026-07-01T12:00", "Europe/Berlin")).toBe("2026-07-01T10:00:00.000Z");
    expect(zonedInputToUtcIso("2026-12-01T12:00", "Europe/Berlin")).toBe("2026-12-01T11:00:00.000Z");
  });

  it("переход через полночь меняет дату", () => {
    expect(zonedInputToUtcIso("2027-01-01T02:00", "Asia/Almaty")).toBe("2026-12-31T21:00:00.000Z");
  });

  it("отклоняет неверный формат", () => {
    expect(() => zonedInputToUtcIso("25.12.2026 19:00", "Asia/Almaty")).toThrow();
  });
});

describe("utcIsoToZonedInput", () => {
  it("обратное преобразование даёт исходное значение", () => {
    for (const zone of ["Asia/Almaty", "Europe/Moscow", "America/New_York", "UTC"]) {
      const iso = zonedInputToUtcIso("2026-12-24T18:30", zone);
      expect(utcIsoToZonedInput(iso, zone)).toBe("2026-12-24T18:30");
    }
  });

  it("показывает полночь как 00, а не 24", () => {
    expect(utcIsoToZonedInput("2026-12-31T19:00:00.000Z", "Asia/Almaty")).toBe("2027-01-01T00:00");
  });
});

describe("isValidTimeZone", () => {
  it("различает существующие и выдуманные пояса", () => {
    expect(isValidTimeZone("Asia/Almaty")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
  });
});
