"use client";

import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { Field, Input, Select } from "@/components/Field";
import { ChipsPicker } from "@/features/questionnaire/ChipsPicker";
import { useDictionaries } from "@/features/questionnaire/api";
import { FORMAT_LABELS } from "@/features/questionnaire/labels";
import { MEETING_FORMATS } from "@/lib/api/contract";
import { cn } from "@/lib/cn";
import { MAX_CAPACITY, MIN_CAPACITY, type GroupFormValues } from "./schema";

/** Выбор «закрытая / открытая» и поля карточки в ленте «Компании». P1a. */
export function OpenGroupFields({ form }: { form: UseFormReturn<GroupFormValues> }) {
  const dictionaries = useDictionaries();
  const { errors } = form.formState;
  const open = useWatch({ control: form.control, name: "visibility" }) === "OPEN";

  return (
    <div className="flex flex-col gap-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-stone-800">Кто может вступить</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ["PRIVATE", "По приглашению", "Только те, кому вы отправите ссылку или код."],
              ["OPEN", "Открытая группа", "Видна в ленте «Компании». Вы решаете, кого принять."],
            ] as const
          ).map(([value, title, text]) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer gap-3 rounded-xl border border-stone-300 bg-white p-3",
                "has-[:checked]:border-pine-700 has-[:checked]:bg-pine-50",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pine-700",
              )}
            >
              <input type="radio" value={value} className="mt-1 accent-pine-700" {...form.register("visibility")} />
              <span>
                <span className="block font-medium text-stone-900">{title}</span>
                <span className="block text-sm text-stone-600">{text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {open && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Город" error={errors.cityId?.message} required>
              {(a11y) => (
                <Select {...a11y} {...form.register("cityId")}>
                  <option value="">Выберите город</option>
                  {dictionaries.data?.cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Формат встреч" error={errors.format?.message} required>
              {(a11y) => (
                <Select {...a11y} {...form.register("format")}>
                  <option value="">Выберите формат</option>
                  {MEETING_FORMATS.map((format) => (
                    <option key={format} value={format}>
                      {FORMAT_LABELS[format]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>

          <Controller
            control={form.control}
            name="interestIds"
            render={({ field }) => (
              <ChipsPicker
                legend="Интересы группы"
                options={dictionaries.data?.interests ?? []}
                value={field.value}
                onChange={field.onChange}
                max={10}
                required
                hint="По ним группу найдут люди с похожими увлечениями."
                error={errors.interestIds?.message}
              />
            )}
          />

          <Field
            label="Сколько всего участников"
            error={errors.capacity?.message}
            hint={`Включая вас. От ${MIN_CAPACITY} до ${MAX_CAPACITY}.`}
            required
          >
            {(a11y) => (
              <Input
                {...a11y}
                type="number"
                inputMode="numeric"
                min={MIN_CAPACITY}
                max={MAX_CAPACITY}
                step={1}
                {...form.register("capacity", {
                  setValueAs: (v: string) => (v === "" || v === undefined ? undefined : Number(v)),
                })}
              />
            )}
          </Field>
        </>
      )}
    </div>
  );
}
