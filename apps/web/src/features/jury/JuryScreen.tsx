"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { InlineError } from "@/components/States";
import { useMe } from "@/features/auth/api";
import type { DemoScenario } from "@/lib/api/contract";
import { useDemoScenario } from "./api";
import { JURY_STEPS } from "./steps";

/** Шпаргалка для показа: каждая функция ТЗ — шаг с готовой демо-группой или ссылкой. */
export function JuryScreen() {
  const router = useRouter();
  const me = useMe();
  const demo = useDemoScenario();

  function start(scenario: DemoScenario) {
    demo.mutate(scenario, {
      onSuccess: ({ groupId }) => router.push(`/groups/${groupId}`),
    });
  }

  return (
    <>
      <PageTitle>Демо для жюри</PageTitle>
      <div className="flex flex-col gap-4">
        <p className="text-stone-700">
          Каждая кнопка создаёт настоящую группу на нужном этапе. Остальные участники — боты, вы — организатор. Всё
          остальное работает как у обычных пользователей.
        </p>
        {me.data && !me.data.emailVerified && (
          <p role="status" className="rounded-2xl bg-amber-50 p-4 text-amber-900">
            Чтобы увидеть письма, подтвердите почту в{" "}
            <Link href="/profile" className="font-semibold underline">
              профиле
            </Link>
            .
          </p>
        )}
        <InlineError error={demo.error} />

        <ol className="flex flex-col gap-4">
          {JURY_STEPS.map((step, index) => (
            <li key={step.title}>
              <Card title={`${index + 1}. ${step.title}`}>
                <div className="flex flex-col gap-3">
                  <p className="text-xs font-bold tracking-wide text-berry-700 uppercase">ТЗ: {step.covers}</p>
                  <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-stone-800">
                    {step.show.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  {step.scenario && (
                    <Button
                      onClick={() => start(step.scenario!)}
                      loading={demo.isPending && demo.variables === step.scenario}
                      disabled={demo.isPending}
                    >
                      Создать демо-группу
                    </Button>
                  )}
                  {step.link && (
                    <Link
                      href={step.link.href}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-pine-700 bg-white px-4 font-semibold text-pine-800"
                    >
                      {step.link.label}
                    </Link>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
