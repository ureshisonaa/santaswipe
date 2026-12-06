import { describe, expect, it } from "vitest";
import { isQuestionnaireComplete, questionnaireSchema, toFormValues } from "./schema";

const complete = {
  bio: "  Люблю настолки  ",
  cityId: "almaty",
  format: "BOTH" as const,
  goals: ["FRIENDS" as const],
  interestIds: ["a", "b", "c"],
};

describe("questionnaireSchema", () => {
  it("принимает анкету с тремя интересами", () => {
    expect(questionnaireSchema.safeParse(complete).success).toBe(true);
  });

  it("требует минимум 3 интереса и не больше 10", () => {
    expect(questionnaireSchema.safeParse({ ...complete, interestIds: ["a", "b"] }).success).toBe(false);
    const eleven = Array.from({ length: 11 }, (_, i) => `i${i}`);
    expect(questionnaireSchema.safeParse({ ...complete, interestIds: eleven }).success).toBe(false);
  });

  it("требует хотя бы одну цель", () => {
    expect(questionnaireSchema.safeParse({ ...complete, goals: [] }).success).toBe(false);
  });
});

describe("isQuestionnaireComplete", () => {
  it("пустая анкета не открывает ленту", () => {
    expect(isQuestionnaireComplete(undefined)).toBe(false);
  });

  it("черновик без формата не считается заполненным", () => {
    expect(isQuestionnaireComplete({ ...complete, format: null })).toBe(false);
  });

  it("заполненная анкета открывает ленту", () => {
    expect(isQuestionnaireComplete(complete)).toBe(true);
  });
});

describe("toFormValues", () => {
  it("превращает отсутствующие поля в пустые", () => {
    expect(toFormValues(undefined)).toEqual({ bio: "", cityId: "", format: "", goals: [], interestIds: [] });
  });
});
