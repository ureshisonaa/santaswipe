import { describe, expect, it } from "vitest";
import { addExclusion, optionsLeft, removeRow, toRows } from "./exclusions";

describe("addExclusion", () => {
  it("«в обе стороны» создаёт два направленных запрета", () => {
    expect(addExclusion([], "a", "b", true)).toEqual([
      { giverId: "a", recipientId: "b" },
      { giverId: "b", recipientId: "a" },
    ]);
  });

  it("не дублирует существующий запрет", () => {
    const once = addExclusion([], "a", "b", false);
    expect(addExclusion(once, "a", "b", true)).toHaveLength(2);
  });

  it("игнорирует запрет самому себе", () => {
    expect(addExclusion([], "a", "a", true)).toEqual([]);
  });
});

describe("toRows / removeRow", () => {
  it("склеивает взаимные запреты в одну строку", () => {
    const list = addExclusion(addExclusion([], "a", "b", true), "c", "a", false);
    expect(toRows(list)).toEqual([
      { firstId: "a", secondId: "b", mutual: true },
      { firstId: "c", secondId: "a", mutual: false },
    ]);
  });

  it("удаление взаимной строки убирает оба направления", () => {
    const list = addExclusion([], "a", "b", true);
    const [row] = toRows(list);
    expect(removeRow(list, row!)).toEqual([]);
  });
});

describe("optionsLeft", () => {
  it("считает оставшихся получателей без себя и запретов", () => {
    const list = addExclusion([], "a", "b", true);
    const left = optionsLeft(list, ["a", "b", "c", "d"]);
    expect(left.get("a")).toBe(2);
    expect(left.get("c")).toBe(3);
  });
});
