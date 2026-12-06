import { z } from "zod";
import { CURRENCIES, MEETING_FORMATS, type GroupDetails, type GroupInput } from "@/lib/api/contract";
import { features } from "@/lib/features";
import { fromMinorUnits, toMinorUnits } from "@/lib/format";
import { isValidTimeZone, utcIsoToZonedInput, zonedInputToUtcIso } from "@/lib/timezone";

const MAX_BUDGET = 10_000_000;

// В P0 обмен рассчитан на 3–12 участников; лимит открытой группы в тех же границах.
export const MIN_CAPACITY = 3;
export const MAX_CAPACITY = 12;
const MAX_GROUP_INTERESTS = 10;

export const groupFormSchema = z
  .object({
    name: z.string().trim().min(2, "Название — от 2 символов").max(60, "Название — до 60 символов"),
    description: z.string().trim().max(500, "Описание — до 500 символов"),
    budget: z
      .number({ error: "Укажите бюджет числом" })
      .positive("Бюджет должен быть больше нуля")
      .max(MAX_BUDGET, "Слишком большой бюджет"),
    currency: z.enum(CURRENCIES),
    timezone: z.string().refine(isValidTimeZone, "Неизвестный часовой пояс"),
    drawAt: z.string().min(1, "Укажите дату жеребьёвки"),
    giftAt: z.string().min(1, "Укажите дату вручения"),
    // Поля открытой группы (P1a). Для закрытой группы не проверяются и не отправляются.
    visibility: z.enum(["PRIVATE", "OPEN"]),
    cityId: z.string(),
    format: z.union([z.enum(MEETING_FORMATS), z.literal("")]),
    interestIds: z.array(z.string()),
    capacity: z.number({ error: "Укажите лимит числом" }).optional(),
    autoDraw: z.boolean(),
    corporate: z.boolean(),
  })
  // Обе даты в одном поясе и формате YYYY-MM-DDTHH:mm, поэтому строки
  // сравниваются так же, как моменты времени.
  .refine((v) => !v.drawAt || !v.giftAt || v.drawAt < v.giftAt, {
    path: ["giftAt"],
    error: "Вручение должно быть позже жеребьёвки",
  })
  .superRefine((v, ctx) => {
    if (v.visibility !== "OPEN") return;
    if (!v.cityId) ctx.addIssue({ code: "custom", path: ["cityId"], message: "Выберите город" });
    if (!v.format) ctx.addIssue({ code: "custom", path: ["format"], message: "Выберите формат" });
    if (v.interestIds.length === 0)
      ctx.addIssue({ code: "custom", path: ["interestIds"], message: "Выберите хотя бы один интерес" });
    if (v.interestIds.length > MAX_GROUP_INTERESTS)
      ctx.addIssue({ code: "custom", path: ["interestIds"], message: `Не больше ${MAX_GROUP_INTERESTS} интересов` });
    const c = v.capacity;
    if (c === undefined || !Number.isInteger(c) || c < MIN_CAPACITY || c > MAX_CAPACITY)
      ctx.addIssue({
        code: "custom",
        path: ["capacity"],
        message: `Лимит — целое число от ${MIN_CAPACITY} до ${MAX_CAPACITY}`,
      });
  });

export type GroupFormValues = z.infer<typeof groupFormSchema>;

export function toGroupInput(values: GroupFormValues): GroupInput {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    budgetMinor: toMinorUnits(values.budget),
    currency: values.currency,
    timezone: values.timezone,
    drawAt: zonedInputToUtcIso(values.drawAt, values.timezone),
    giftAt: zonedInputToUtcIso(values.giftAt, values.timezone),
    autoDraw: values.autoDraw,
    ...toOpenGroupInput(values),
  };
}

/**
 * Поля видимости отправляем, только когда P1a включён: сервер P0 со строгим
 * белым списком полей отклонил бы незнакомые ключи.
 */
function toOpenGroupInput(values: GroupFormValues): Partial<GroupInput> {
  if (values.corporate)
    return {
      corporate: true,
      ...(features.groupDiscovery ? { visibility: "PRIVATE" } : {}),
    };
  if (values.visibility !== "OPEN") return features.groupDiscovery ? { visibility: "PRIVATE" } : {};
  return {
    visibility: "OPEN",
    cityId: values.cityId,
    format: values.format || undefined,
    interestIds: values.interestIds,
    capacity: values.capacity,
  };
}

export function fromGroup(group: GroupDetails): GroupFormValues {
  return {
    name: group.name,
    description: group.description,
    budget: fromMinorUnits(group.budgetMinor),
    currency: group.currency,
    timezone: group.timezone,
    drawAt: utcIsoToZonedInput(group.drawAt, group.timezone),
    giftAt: utcIsoToZonedInput(group.giftAt, group.timezone),
    visibility: group.visibility ?? "PRIVATE",
    cityId: group.cityId ?? "",
    format: group.format ?? "",
    interestIds: group.interestIds ?? [],
    capacity: group.capacity ?? undefined,
    autoDraw: group.autoDraw,
    corporate: group.corporate,
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function defaultGroupValues(timezone: string, now = Date.now(), open = false): GroupFormValues {
  const drawAt = utcIsoToZonedInput(new Date(now + DAY_MS).toISOString(), timezone).slice(0, 10) + "T19:00";
  const giftAt = utcIsoToZonedInput(new Date(now + 15 * DAY_MS).toISOString(), timezone).slice(0, 10) + "T19:00";
  return {
    name: "",
    description: "",
    budget: 10_000,
    currency: "KZT",
    timezone,
    drawAt,
    giftAt,
    visibility: open ? "OPEN" : "PRIVATE",
    cityId: "",
    format: "",
    interestIds: [],
    capacity: open ? 8 : undefined,
    autoDraw: true,
    corporate: false,
  };
}
