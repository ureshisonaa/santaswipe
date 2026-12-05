import { z } from "zod";
import {
  MEETING_FORMATS,
  MEETING_GOALS,
  type Questionnaire,
} from "@/lib/api/contract";

// Границы из раздела 1 ТЗ. Сервер проверяет их ещё раз, здесь — чтобы
// человек увидел ошибку сразу, без запроса.
export const MIN_INTERESTS = 3;
export const MAX_INTERESTS = 10;

export const questionnaireSchema = z.object({
  bio: z.string().trim().max(500, "Описание — до 500 символов"),
  cityId: z.string().min(1, "Выберите город"),
  format: z.enum(MEETING_FORMATS, { error: "Выберите формат" }),
  goals: z.array(z.enum(MEETING_GOALS)).min(1, "Выберите хотя бы одну цель"),
  interestIds: z
    .array(z.string())
    .min(MIN_INTERESTS, `Выберите хотя бы ${MIN_INTERESTS} интереса`)
    .max(MAX_INTERESTS, `Можно выбрать до ${MAX_INTERESTS} интересов`),
});

export type QuestionnaireValues = z.infer<typeof questionnaireSchema>;

/** Черновик из сервера: незаполненные поля превращаем в пустые значения формы. */
export function toFormValues(saved: Questionnaire | undefined): QuestionnaireValues {
  return {
    bio: saved?.bio ?? "",
    cityId: saved?.cityId ?? "",
    // Пустой формат форма не примет, но для черновика это нормально:
    // ошибку человек увидит при сохранении.
    format: (saved?.format ?? "") as QuestionnaireValues["format"],
    goals: saved?.goals ?? [],
    interestIds: saved?.interestIds ?? [],
  };
}

export function toQuestionnaire(values: QuestionnaireValues): Questionnaire {
  return { ...values, bio: values.bio.trim() };
}

/** Анкета заполнена настолько, что можно открыть ленту групп. */
export function isQuestionnaireComplete(q: Questionnaire | undefined): boolean {
  return questionnaireSchema.safeParse(toFormValues(q)).success;
}
