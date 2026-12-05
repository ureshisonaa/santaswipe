import { describe, expect, it } from "vitest";
import { defaultGroupValues, groupFormSchema, toGroupInput } from "./schema";

const NOW = Date.parse("2026-12-05T08:00:00Z");

describe("groupFormSchema: открытая группа", () => {
  it("закрытой группе город, интересы и лимит не нужны", () => {
    expect(groupFormSchema.safeParse({ ...defaultGroupValues("Asia/Almaty", NOW), name: "Офис" }).success).toBe(true);
  });

  it("открытая группа требует город, формат, интересы и лимит", () => {
    const result = groupFormSchema.safeParse({ ...defaultGroupValues("Asia/Almaty", NOW, true), name: "Настолки" });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((issue) => issue.path.join("."));
    expect(paths).toEqual(expect.arrayContaining(["cityId", "format", "interestIds"]));
  });

  it("лимит участников — от 3 до 12", () => {
    const base = {
      ...defaultGroupValues("Asia/Almaty", NOW, true),
      name: "Настолки",
      cityId: "ala",
      format: "OFFLINE" as const,
      interestIds: ["i1"],
    };
    expect(groupFormSchema.safeParse({ ...base, capacity: 8 }).success).toBe(true);
    expect(groupFormSchema.safeParse({ ...base, capacity: 2 }).success).toBe(false);
    expect(groupFormSchema.safeParse({ ...base, capacity: 13 }).success).toBe(false);
  });
});

describe("toGroupInput", () => {
  it("для открытой группы отправляет поля ленты", () => {
    const input = toGroupInput({
      ...defaultGroupValues("Asia/Almaty", NOW, true),
      name: "Настолки",
      cityId: "ala",
      format: "OFFLINE",
      interestIds: ["i1"],
      capacity: 8,
    });
    expect(input).toMatchObject({ visibility: "OPEN", cityId: "ala", format: "OFFLINE", capacity: 8 });
  });

  it("для закрытой группы поля ленты не отправляются", () => {
    const input = toGroupInput({ ...defaultGroupValues("Asia/Almaty", NOW), name: "Офис" });
    expect(input).not.toHaveProperty("cityId");
    expect(input).not.toHaveProperty("capacity");
  });
});
