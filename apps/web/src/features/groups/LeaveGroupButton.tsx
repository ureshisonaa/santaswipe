"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { InlineError } from "@/components/States";
import { useLeaveGroup } from "./api";

export function LeaveGroupButton({ groupId }: { groupId: string }) {
  const router = useRouter();
  const leave = useLeaveGroup(groupId);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="ghost" className="text-berry-700" onClick={() => setOpen(true)}>
        Выйти из группы
      </Button>
      <ConfirmDialog
        open={open}
        title="Выйти из группы?"
        confirmLabel="Выйти"
        danger
        loading={leave.isPending}
        onClose={() => {
          setOpen(false);
          leave.reset();
        }}
        onConfirm={() => leave.mutate(undefined, { onSuccess: () => router.replace("/groups") })}
      >
        <p>Ваш вишлист в этой группе удалится. Вернуться можно по новому приглашению.</p>
        <InlineError error={leave.error} />
      </ConfirmDialog>
    </>
  );
}
