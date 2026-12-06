import { describe, expect, it } from "vitest";
import { formatMoney, plural, toMinorUnits } from "./format";

// Intl ставит неразрывные пробелы; для сравнения заменяем их обычными.
const normalize = (s: string) => s.replace(/[  ]/g, " ");

describe("formatMoney", () => {
  it("целую сумму показывает без копеек", () => {
    expect(normalize(formatMoney(1_000_000, "KZT"))).toBe("10 000 ₸");
  });

  it("дробную сумму показывает с двумя знаками", () => {
    expect(normalize(formatMoney(150_050, "RUB"))).toBe("1 500,50 ₽");
  });
});

describe("toMinorUnits", () => {
  it("не теряет копейки на дробях с плавающей точкой", () => {
    expect(toMinorUnits(19.99)).toBe(1999);
    expect(toMinorUnits(0.1 + 0.2)).toBe(30);
  });
});

describe("plural", () => {
  const forms: [string, string, string] = ["участник", "участника", "участников"];
  it.each([
    [1, "участник"],
    [2, "участника"],
    [5, "участников"],
    [11, "участников"],
    [12, "участников"],
    [21, "участник"],
    [22, "участника"],
    [111, "участников"],
  ])("%i → %s", (n, expected) => {
    expect(plural(n, forms)).toBe(expected);
  });
});
