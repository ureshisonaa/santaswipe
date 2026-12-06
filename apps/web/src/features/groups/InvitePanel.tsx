"use client";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { CopyButton } from "@/components/CopyButton";
import { InlineError } from "@/components/States";
import { formatDate } from "@/lib/format";
import { useCreateInvite } from "./api";

/**
 * Сервер хранит только хеш приглашения, поэтому показать старую ссылку
 * повторно нельзя — можно только выпустить новую (старая при этом отзывается).
 */
export function InvitePanel({ groupId }: { groupId: string }) {
  const invite = useCreateInvite(groupId);
  // invite.data появляется только после нажатия кнопки, то есть уже в браузере:
  // при серверном рендере window здесь не читается.
  const link = invite.data ? `${window.location.origin}/join/${encodeURIComponent(invite.data.token)}` : null;

  return (
    <Card title="Пригласить участников">
      {invite.data && link ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <p className="text-sm text-stone-600">Ссылка</p>
            <p className="break-all rounded-xl bg-stone-50 p-3 font-mono text-sm">{link}</p>
            <CopyButton value={link} label="Скопировать ссылку" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-stone-600">Или код</p>
            <p className="rounded-xl bg-stone-50 p-3 text-center font-mono text-2xl tracking-widest">
              {invite.data.code}
            </p>
            <CopyButton value={invite.data.code} label="Скопировать код" />
          </div>
          <p className="text-sm text-stone-600">
            Действует до {formatDate(invite.data.expiresAt)} или до жеребьёвки. Сохраните ссылку сейчас:
            показать её ещё раз не получится, только выпустить новую.
          </p>
          <Button variant="ghost" onClick={() => invite.mutate()} loading={invite.isPending}>
            Выпустить новую ссылку
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-stone-700">Получите ссылку и код, чтобы отправить их друзьям в любой мессенджер.</p>
          <InlineError error={invite.error} />
          <Button onClick={() => invite.mutate()} loading={invite.isPending}>
            Получить ссылку
          </Button>
        </div>
      )}
    </Card>
  );
}
