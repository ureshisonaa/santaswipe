import { describe, expect, it } from "vitest";
import { safeExternalUrl, safeNextPath } from "./navigation";

describe("safeNextPath", () => {
  it("пропускает пути внутри сайта", () => {
    expect(safeNextPath("/join/abc")).toBe("/join/abc");
    expect(safeNextPath("/groups/1?tab=chat")).toBe("/groups/1?tab=chat");
  });

  it("не пускает на чужие сайты", () => {
    expect(safeNextPath("https://evil.example")).toBe("/groups");
    expect(safeNextPath("//evil.example")).toBe("/groups");
    expect(safeNextPath("/\\evil.example")).toBe("/groups");
    expect(safeNextPath("javascript:alert(1)")).toBe("/groups");
  });

  it("без значения возвращает запасной путь", () => {
    expect(safeNextPath(null)).toBe("/groups");
    expect(safeNextPath("", "/")).toBe("/");
  });
});

describe("safeExternalUrl", () => {
  it("принимает только http и https", () => {
    expect(safeExternalUrl("https://kaspi.kz/shop/item")).toBe("https://kaspi.kz/shop/item");
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(safeExternalUrl("data:text/html,hi")).toBeNull();
    expect(safeExternalUrl("не ссылка")).toBeNull();
  });
});
