"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Field, Textarea } from "@/components/Field";
import { InlineError } from "@/components/States";
import type { GroupDetails } from "@/lib/api/contract";
import { formatDateTime } from "@/lib/format";
import { useCancelGroup, useCompleteGroup } from "./api";

export function CompleteGroupPanel({ group }: { group: GroupDetails }) {
  const complete = useCompleteGroup(group.id);
  const [open, setOpen] = useState(false);
  // Момент открытия экрана фиксируем один раз: рендер не должен зависеть от часов.
  const [openedAt] = useState(Date.now);
  const early = openedAt < Date.parse(group.giftAt);

  return (
    <Card title="Завершение обмена">
      <p className="text-stone-700">
        {early
          ? `Обмен завершится сам ${formatDateTime(group.giftAt, group.timezone)}. Если все уже вручили подарки, можно завершить раньше.`
          : "Дата вручения прошла, обмен скоро завершится сам. Можно не ждать и завершить сейчас."}
      </p>
      <Button variant="secondary" className="mt-3" onClick={() => setOpen(true)}>
        Завершить обмен
      </Button>

      <ConfirmDialog
        open={open}
        title="Завершить обмен?"
        confirmLabel="Завершить"
        loading={complete.isPending}
        onClose={() => {
          setOpen(false);
          complete.reset();
        }}
        onConfirm={() => complete.mutate(undefined, { onSuccess: () => setOpen(false) })}
      >
        <div className="flex flex-col gap-3">
          <p>
            Новые сообщения в анонимных чатах закроются. Санты смогут раскрыть себя, если захотят, —
            без их согласия имена никто не увидит.
          </p>
          <p>Отметить «Подарок получен» можно будет и после завершения.</p>
          <InlineError error={complete.error} />
        </div>
      </ConfirmDialog>
    </Card>
  );
}

export function CancelGroupButton({ groupId }: { groupId: string }) {
  const router = useRouter();
  const cancel = useCancelGroup(groupId);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Отменить группу
      </Button>
      <ConfirmDialog
        open={open}
        title="Отменить группу?"
        confirmLabel="Отменить группу"
        cancelLabel="Не отменять"
        danger
        loading={cancel.isPending}
        confirmDisabled={reason.trim().length < 3}
        onClose={() => {
          setOpen(false);
          cancel.reset();
        }}
        onConfirm={() => cancel.mutate(reason.trim(), { onSuccess: () => router.replace("/groups") })}
      >
        <div className="flex flex-col gap-3">
          <p>Участники получат уведомление. Вернуть группу будет нельзя — только создать новую.</p>
          <Field label="Причина" hint="Её увидят участники.">
            {(a11y) => <Textarea {...a11y} value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} />}
          </Field>
          <InlineError error={cancel.error} />
        </div>
      </ConfirmDialog>
    </>
  );
}
