import { describe, expect, it } from "vitest";
import { cleanOnboardingAnswers, onboardingQuestions, saveOnboardingSchema, type OnboardingAnswers } from "@santaswipe/contracts";

describe("Пути анкеты", () => {
  it("содержит вопросы для каждой категории, в том числе совмещения и другого занятия", () => {
    expect(onboardingQuestions({ activity: "Учусь в школе" }).map((q) => q.id)).toEqual(["displayName", "age", "activity", "day", "studyField", "exams", "studentHobbies", "studentNeeds"]);
    expect(onboardingQuestions({ activity: "Работаю" }).map((q) => q.id)).toContain("workComfort");
    expect(onboardingQuestions({ activity: "Предприниматель / фрилансер" }).map((q) => q.id)).toContain("businessInspiration");
    expect(onboardingQuestions({ activity: "Работаю и учусь" })).toHaveLength(12);
    expect(onboardingQuestions({ activity: "Другое", track: "Учёба" }).map((q) => q.id)).toContain("exams");
  });
  it("при смене категории стирает ответы предыдущей ветки", () => {
    expect(cleanOnboardingAnswers({ activity: "Работаю", workField: "Образование", studyField: "Другое", exams: ["ЕНТ"] })).toEqual({ activity: "Работаю", workField: "Образование" });
  });
  it("разрешает сохранение черновика, но требует все видимые вопросы для завершения", () => {
    expect(saveOnboardingSchema.safeParse({ answers: { displayName: "Имя" }, completed: false }).success).toBe(true);
    expect(saveOnboardingSchema.safeParse({ answers: { displayName: "Имя" }, completed: true }).success).toBe(false);
    const answers: OnboardingAnswers = { displayName: "Имя", age: "35+", activity: "Работаю", day: "За компьютером", workField: "Образование", workFormat: "Удалённо", workHobbies: ["Чтение"], workComfort: ["Кофе / чай"] };
    expect(saveOnboardingSchema.safeParse({ answers, completed: true }).success).toBe(true);
    expect(saveOnboardingSchema.safeParse({ answers: { ...answers, workHobbies: [] }, completed: true }).success).toBe(false);
  });
});
