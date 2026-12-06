import { describe, expect, it } from "vitest";
import { cleanOnboardingAnswers, onboardingQuestionAnswered, onboardingQuestions, saveOnboardingSchema, type OnboardingAnswers } from "@santaswipe/contracts";

const giftPreferences: OnboardingAnswers = { giftCategories: ["Книги"], giftStyle: "Практичный", giftDislikes: "Нет", handmade: "Очень люблю", giftRestrictions: ["Нет ограничений"] };

describe("Пути анкеты", () => {
  it("содержит вопросы для каждой категории, в том числе совмещения и другого занятия", () => {
    expect(onboardingQuestions({ activity: "Учусь в школе" }).map((q) => q.id)).toEqual(["displayName", "age", "city", "activity", "day", "studyField", "exams", "studentHobbies", "studentNeeds", "giftCategories", "giftStyle", "giftDislikes", "giftHobbies", "handmade", "giftRestrictions"]);
    expect(onboardingQuestions({ activity: "Работаю" }).map((q) => q.id)).toContain("workComfort");
    expect(onboardingQuestions({ activity: "Предприниматель / фрилансер" }).map((q) => q.id)).toContain("businessInspiration");
    expect(onboardingQuestions({ activity: "Работаю и учусь" })).toHaveLength(19);
    expect(onboardingQuestions({ activity: "Другое", track: "Учёба" }).map((q) => q.id)).toContain("exams");
  });
  it("при смене категории стирает ответы предыдущей ветки", () => {
    expect(cleanOnboardingAnswers({ activity: "Работаю", workField: "Образование", studyField: "Другое", exams: ["ЕНТ"] })).toEqual({ activity: "Работаю", workField: "Образование" });
  });
  it("разрешает сохранение черновика, но требует все видимые вопросы для завершения", () => {
    expect(saveOnboardingSchema.safeParse({ answers: { displayName: "Имя" }, completed: false }).success).toBe(true);
    expect(saveOnboardingSchema.safeParse({ answers: { displayName: "Имя" }, completed: true }).success).toBe(false);
    const answers: OnboardingAnswers = { displayName: "Имя", age: "35+", city: "Караганда", activity: "Работаю", day: "За компьютером", workField: "Образование", workFormat: "Удалённо", workHobbies: ["Чтение"], workComfort: ["Кофе / чай"], ...giftPreferences };
    expect(saveOnboardingSchema.safeParse({ answers, completed: true }).success).toBe(true);
    expect(saveOnboardingSchema.safeParse({ answers: { ...answers, workHobbies: [] }, completed: true }).success).toBe(false);
    const { city: _city, ...withoutCity } = answers;
    expect(saveOnboardingSchema.safeParse({ answers: withoutCity, completed: true }).success).toBe(false);
    expect(saveOnboardingSchema.safeParse({ answers: { ...answers, city: "Лондон" }, completed: true }).success).toBe(false);
  });
  it("добавляет подарочный блок всем веткам и разрешает пропустить только необязательное хобби", () => {
    for (const activity of ["Учусь в школе", "Работаю", "Предприниматель / фрилансер"] as const) {
      expect(onboardingQuestions({ activity }).slice(-6).map((q) => q.id)).toEqual(["giftCategories", "giftStyle", "giftDislikes", "giftHobbies", "handmade", "giftRestrictions"]);
    }
    const questions = onboardingQuestions({});
    expect(onboardingQuestionAnswered(questions.find((q) => q.id === "giftHobbies")!, {})).toBe(true);
    expect(onboardingQuestionAnswered(questions.find((q) => q.id === "giftDislikes")!, { giftDislikes: " " })).toBe(false);
  });
  it("сохраняет подарочные предпочтения при смене занятия и очищает неактуальное уточнение", () => {
    expect(cleanOnboardingAnswers({ activity: "Работаю", ...giftPreferences, restrictionDetails: "Уже не нужно" })).toEqual({ activity: "Работаю", ...giftPreferences });
    expect(cleanOnboardingAnswers({ giftRestrictions: ["Другое"], restrictionDetails: "Особое пожелание" }).restrictionDetails).toBe("Особое пожелание");
  });
});
