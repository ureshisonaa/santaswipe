"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { InlineError } from "@/components/States";
import { ApiError } from "@/lib/api/client";
import { memberLimit, type GroupDetails } from "@/lib/api/contract";
import { errorMessage, isApiError } from "@/lib/api/errors";
import { plural } from "@/lib/format";
import { newClientId } from "@/lib/ids";
import { useDraw, useGroup } from "./api";

const MIN_MEMBERS = 3;

type Step = "closed" | "confirm" | "warnings";

export function DrawPanel({ group }: { group: GroupDetails }) {
  const draw = useDraw(group.id);
  const { refetch } = useGroup(group.id);
  const [step, setStep] = useState<Step>("closed");
  const [warning, setWarning] = useState("");

  // Один ключ на одну попытку с одинаковым телом. Повтор после обрыва сети
  // идёт с тем же ключом, а повтор с confirmWarnings=true — уже с новым:
  // сервер отвечает 409 на тот же ключ с другим телом.
  const attempt = useRef<{ key: string; confirmWarnings: boolean } | null>(null);

  const count = group.members.length;
  const notReady = group.members.filter((m) => m.isReady === false).length;
  const tooFew = count < MIN_MEMBERS;
  const maxMembers = memberLimit(group.corporate);
  const tooMany = count > maxMembers;

  function run(confirmWarnings: boolean) {
    if (!attempt.current || attempt.current.confirmWarnings !== confirmWarnings) {
      attempt.current = { key: newClientId(), confirmWarnings };
    }
    draw.mutate(
      { confirmWarnings, idempotencyKey: attempt.current.key },
      {
        onSuccess: () => {
          attempt.current = null;
          setStep("closed");
        },
        onError: (error) => {
          if (!(error instanceof ApiError && error.isNetwork)) attempt.current = null;
          if (isApiError(error, "DRAW_CONFIRMATION_REQUIRED")) {
            setWarning(error instanceof ApiError ? error.message : "");
            setStep("warnings");
            draw.reset();
          } else if (isApiError(error, "GROUP_ALREADY_DRAWN")) {
            setStep("closed");
            void refetch();
          }
        },
      },
    );
  }

  return (
    <Card title="Жеребьёвка">
      <div className="flex flex-col gap-3">
        <p className="text-stone-700">
          {group.autoDraw
            ? "Сервер проведёт жеребьёвку сам в назначенную дату. Можно и не ждать — запустите вручную."
            : "Запустить можно в любой момент — плановая дата ни к чему не обязывает."}{" "}
          После запуска состав группы зафиксируется.
        </p>
        {notReady > 0 && (
          <p className="text-sm text-stone-700">
            Не отметили готовность: {notReady} {plural(notReady, ["участник", "участника", "участников"])}.
          </p>
        )}
        {tooFew && <p className="text-sm text-berry-700">Нужно минимум {MIN_MEMBERS} участника.</p>}
        {tooMany && <p className="text-sm text-berry-700">Сейчас поддерживается до {maxMembers} участников.</p>}

        <Link href={`/groups/${group.id}/exclusions`} className="text-sm font-semibold text-pine-800 underline">
          Кто кому не дарит
        </Link>

        <Button onClick={() => setStep("confirm")} disabled={tooFew || tooMany}>
          Провести жеребьёвку
        </Button>
        {step === "closed" && <InlineError error={draw.error} />}
      </div>

      <ConfirmDialog
        open={step !== "closed"}
        title={step === "warnings" ? "Не все готовы" : "Провести жеребьёвку?"}
        confirmLabel={step === "warnings" ? "Всё равно запустить" : "Запустить"}
        loading={draw.isPending}
        onClose={() => {
          setStep("closed");
          draw.reset();
        }}
        onConfirm={() => run(step === "warnings")}
      >
        <div className="flex flex-col gap-3">
          {step === "warnings" ? (
            <p>{warning || "Не все участники отметили готовность или заполнили вишлист."}</p>
          ) : (
            <p>
              Каждый получит одного человека, которому дарит. Вступить в группу и выйти из неё после
              этого будет нельзя.
            </p>
          )}
          {count === MIN_MEMBERS && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              В группе из трёх человек каждый, зная своего получателя, может догадаться, кто кому дарит.
              Тайна сохранится лучше, если позвать ещё хотя бы одного участника.
            </p>
          )}
          {draw.isError && (
            <p role="alert" className="text-sm text-berry-700">
              {errorMessage(draw.error)}
            </p>
          )}
        </div>
      </ConfirmDialog>
    </Card>
  );
}
