"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { Field, Select, Textarea } from "@/components/Field";
import { ErrorState, InlineError, Loading } from "@/components/States";
import { ApiError } from "@/lib/api/client";
import { MEETING_FORMATS, MEETING_GOALS, type Dictionaries, type Questionnaire } from "@/lib/api/contract";
import { cn } from "@/lib/cn";
import { useDictionaries, useMyQuestionnaire, useSaveQuestionnaire } from "./api";
import { ChipsPicker } from "./ChipsPicker";
import { FORMAT_LABELS, GOAL_LABELS } from "./labels";
import {
  MAX_INTERESTS,
  questionnaireSchema,
  toFormValues,
  toQuestionnaire,
  type QuestionnaireValues,
} from "./schema";

export function QuestionnaireScreen() {
  const dictionaries = useDictionaries();
  const me = useMyQuestionnaire();

  return (
    <>
      <PageTitle
        back={
          <Link href="/profile" className="text-sm text-pine-800 underline">
            ← Профиль
          </Link>
        }
      >
        Анкета
      </PageTitle>
      <p className="mb-4 text-stone-700">
        По анкете мы подбираем открытые группы: рядом с вами, в удобном формате и с общими интересами.
      </p>
      {dictionaries.isPending || me.isPending ? (
        <Loading />
      ) : dictionaries.isError ? (
        <ErrorState error={dictionaries.error} onRetry={() => dictionaries.refetch()} />
      ) : (
        <QuestionnaireForm dictionaries={dictionaries.data} saved={me.questionnaire} />
      )}
    </>
  );
}

const SERVER_FIELDS: Partial<Record<string, keyof QuestionnaireValues>> = {
  bio: "bio",
  cityId: "cityId",
  format: "format",
  goals: "goals",
  interestIds: "interestIds",
};

function QuestionnaireForm({ dictionaries, saved }: { dictionaries: Dictionaries; saved?: Questionnaire }) {
  const router = useRouter();
  const save = useSaveQuestionnaire();
  const [defaults] = useState(() => toFormValues(saved));
  const form = useForm<QuestionnaireValues>({ resolver: zodResolver(questionnaireSchema), defaultValues: defaults });
  const { errors } = form.formState;

  useEffect(() => {
    if (!(save.error instanceof ApiError)) return;
    for (const [field, messages] of Object.entries(save.error.fieldErrors)) {
      const target = SERVER_FIELDS[field];
      if (target) form.setError(target, { message: messages[0] });
    }
  }, [save.error, form]);

  const goalOptions = MEETING_GOALS.map((id) => ({ id, name: GOAL_LABELS[id] }));

  return (
    <Card>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={form.handleSubmit((values) =>
          save.mutate(toQuestionnaire(values), { onSuccess: () => router.push("/discover") }),
        )}
      >
        <Field label="Город" error={errors.cityId?.message} required>
          {(a11y) => (
            <Select {...a11y} {...form.register("cityId")}>
              <option value="">Выберите город</option>
              {dictionaries.cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-stone-800">
            Как удобнее встречаться
            <span className="text-berry-700" aria-hidden>
              {" "}*
            </span>
          </legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {MEETING_FORMATS.map((format) => (
              <label
                key={format}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-3",
                  "has-[:checked]:border-pine-700 has-[:checked]:bg-pine-50",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pine-700",
                )}
              >
                <input type="radio" value={format} className="accent-pine-700" {...form.register("format")} />
                {FORMAT_LABELS[format]}
              </label>
            ))}
          </div>
          {errors.format?.message && (
            <p role="alert" className="mt-2 text-sm text-berry-700">
              {errors.format.message}
            </p>
          )}
        </fieldset>

        <Controller
          control={form.control}
          name="goals"
          render={({ field }) => (
            <ChipsPicker
              legend="Что ищете"
              options={goalOptions}
              value={field.value}
              onChange={field.onChange}
              required
              error={errors.goals?.message}
            />
          )}
        />

        <Controller
          control={form.control}
          name="interestIds"
          render={({ field }) => (
            <ChipsPicker
              legend="Интересы"
              options={dictionaries.interests}
              value={field.value}
              onChange={field.onChange}
              max={MAX_INTERESTS}
              required
              hint="Минимум 3. Чем точнее, тем лучше подбор."
              error={errors.interestIds?.message}
            />
          )}
        />

        <Field
          label="О себе"
          error={errors.bio?.message}
          hint="Необязательно. Чем занимаетесь, что хотите делать вместе — до 500 символов."
        >
          {(a11y) => <Textarea {...a11y} maxLength={500} {...form.register("bio")} />}
        </Field>

        <InlineError error={save.error} />
        <Button type="submit" loading={save.isPending}>
          Сохранить и смотреть группы
        </Button>
      </form>
    </Card>
  );
}
