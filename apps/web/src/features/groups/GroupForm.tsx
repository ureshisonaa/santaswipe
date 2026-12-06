"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/Button";
import { Field, Input, Select, Textarea } from "@/components/Field";
import { InlineError } from "@/components/States";
import { ApiError } from "@/lib/api/client";
import { CORPORATE_MAX_MEMBERS, CURRENCIES, type GroupInput } from "@/lib/api/contract";
import { features } from "@/lib/features";
import { COMMON_TIME_ZONES } from "@/lib/timezone";
import { OpenGroupFields } from "./OpenGroupFields";
import { groupFormSchema, toGroupInput, type GroupFormValues } from "./schema";

interface GroupFormProps {
  defaultValues: GroupFormValues;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  /** Предупреждение над кнопкой, например про сброс готовности при правке. */
  notice?: string;
  /** Корпоративный режим выбирается только при создании группы. */
  allowCorporate?: boolean;
  onSubmit: (input: GroupInput) => void;
}

const CURRENCY_LABELS: Record<(typeof CURRENCIES)[number], string> = {
  KZT: "₸ тенге",
  RUB: "₽ рубли",
  USD: "$ доллары",
};

const SERVER_FIELDS: Partial<Record<string, keyof GroupFormValues>> = {
  name: "name",
  description: "description",
  budgetMinor: "budget",
  currency: "currency",
  timezone: "timezone",
  drawAt: "drawAt",
  giftAt: "giftAt",
  visibility: "visibility",
  cityId: "cityId",
  format: "format",
  interestIds: "interestIds",
  capacity: "capacity",
};

export function GroupForm({
  defaultValues,
  submitLabel,
  pending,
  error,
  notice,
  allowCorporate,
  onSubmit,
}: GroupFormProps) {
  const form = useForm<GroupFormValues>({
    resolver: zodResolver(groupFormSchema),
    defaultValues,
  });
  const { errors } = form.formState;
  const timezone = useWatch({ control: form.control, name: "timezone" });
  const corporate = useWatch({ control: form.control, name: "corporate" });
  const zones = COMMON_TIME_ZONES.includes(timezone) ? COMMON_TIME_ZONES : [timezone, ...COMMON_TIME_ZONES];

  useEffect(() => {
    if (!(error instanceof ApiError)) return;
    for (const [field, messages] of Object.entries(error.fieldErrors)) {
      const target = SERVER_FIELDS[field];
      if (target) form.setError(target, { message: messages[0] });
    }
  }, [error, form]);

  return (
    <form onSubmit={form.handleSubmit((values) => onSubmit(toGroupInput(values)))} noValidate className="flex flex-col gap-4">
      <Field label="Название" error={errors.name?.message} required>
        {(a11y) => <Input {...a11y} placeholder="Например, «Офис, 3 этаж»" {...form.register("name")} />}
      </Field>

      <Field label="Описание и правила" error={errors.description?.message} hint="Необязательно. Например, где и когда вручаем подарки.">
        {(a11y) => <Textarea {...a11y} {...form.register("description")} />}
      </Field>

      <div className="grid grid-cols-[1fr_auto] gap-3">
        <Field label="Бюджет подарка" error={errors.budget?.message} required>
          {(a11y) => (
            <Input {...a11y} type="number" inputMode="decimal" min={1} step="any" {...form.register("budget", { valueAsNumber: true })} />
          )}
        </Field>
        <Field label="Валюта" error={errors.currency?.message}>
          {(a11y) => (
            <Select {...a11y} {...form.register("currency")}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {CURRENCY_LABELS[c]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <Field label="Часовой пояс группы" error={errors.timezone?.message} hint="Даты ниже указываются по этому времени.">
        {(a11y) => (
          <Select {...a11y} {...form.register("timezone")}>
            {zones.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replace("_", " ")}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Жеребьёвка"
          error={errors.drawAt?.message}
          hint="Плановая дата. Запустить можно и раньше."
          required
        >
          {(a11y) => <Input {...a11y} type="datetime-local" {...form.register("drawAt")} />}
        </Field>
        <Field label="Вручение подарков" error={errors.giftAt?.message} required>
          {(a11y) => <Input {...a11y} type="datetime-local" {...form.register("giftAt")} />}
        </Field>
      </div>

      <label className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 size-5 accent-pine-700" {...form.register("autoDraw")} />
        <span>
          <span className="font-medium">Автоматическая жеребьёвка</span>
          <span className="block text-sm text-stone-600">
            Сервер проведёт её сам в назначенную дату и пришлёт всем письмо. Запустить вручную можно и раньше.
          </span>
        </span>
      </label>

      {allowCorporate && (
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 size-5 accent-pine-700" {...form.register("corporate")} />
          <span>
            <span className="font-medium">Корпоративный режим</span>
            <span className="block text-sm text-stone-600">
              До {CORPORATE_MAX_MEMBERS} участников и импорт списка сотрудников по почте. Группа будет закрытой.
            </span>
          </span>
        </label>
      )}

      {features.groupDiscovery && !corporate && <OpenGroupFields form={form} />}

      {notice && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{notice}</p>}
      <InlineError error={error} />

      <Button type="submit" loading={pending}>
        {submitLabel}
      </Button>
    </form>
  );
}
