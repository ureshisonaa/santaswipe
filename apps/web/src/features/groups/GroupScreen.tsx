"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { ErrorState, Loading } from "@/components/States";
import { CORPORATE_MAX_MEMBERS, type GroupDetails } from "@/lib/api/contract";
import { features } from "@/lib/features";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useGroup, useUpdateGroup } from "./api";
import { CancelGroupButton, CompleteGroupPanel } from "./FinishPanels";
import { DrawPanel } from "./DrawPanel";
import { GroupForm } from "./GroupForm";
import { ImportPanel } from "./ImportPanel";
import { InvitePanel } from "./InvitePanel";
import { JoinRequestsPanel } from "./JoinRequestsPanel";
import { LeaveGroupButton } from "./LeaveGroupButton";
import { MembersList } from "./MembersList";
import { MyParticipation } from "./MyParticipation";
import { ProgressPanel } from "./ProgressPanel";
import { RevealsBoard } from "./RevealsBoard";
import { fromGroup } from "./schema";
import { StateBadge } from "./StateBadge";

export function GroupScreen({ groupId }: { groupId: string }) {
  const group = useGroup(groupId);

  if (group.isPending) return <Loading />;
  if (group.isError) return <ErrorState error={group.error} onRetry={() => group.refetch()} />;
  return <GroupContent group={group.data} />;
}

function GroupContent({ group }: { group: GroupDetails }) {
  const [editing, setEditing] = useState(false);
  const open = group.state === "OPEN" || group.state === "DRAFT";
  const afterDraw = group.state === "DRAWN" || group.state === "COMPLETED";

  return (
    <>
      <PageTitle
        back={
          <Link href="/groups" className="text-sm text-pine-800 underline">
            ← Мои группы
          </Link>
        }
      >
        {group.name}
      </PageTitle>

      <div className="flex flex-col gap-4">
        <Card>
          <div className="flex flex-col gap-2">
            <StateBadge state={group.state} />
            {group.description && <p className="whitespace-pre-line text-stone-800">{group.description}</p>}
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-stone-600">Бюджет</dt>
              <dd className="font-medium">{formatMoney(group.budgetMinor, group.currency)}</dd>
              <dt className="text-stone-600">Жеребьёвка</dt>
              <dd>{formatDateTime(group.drawAt, group.timezone)}</dd>
              <dt className="text-stone-600">Вручение</dt>
              <dd>{formatDateTime(group.giftAt, group.timezone)}</dd>
              {open && (
                <>
                  <dt className="text-stone-600">Запуск</dt>
                  <dd>{group.autoDraw ? "Автоматически в дату жеребьёвки" : "Вручную, организатором"}</dd>
                </>
              )}
              {group.corporate && (
                <>
                  <dt className="text-stone-600">Режим</dt>
                  <dd>Корпоративный, до {CORPORATE_MAX_MEMBERS} участников</dd>
                </>
              )}
              {features.groupDiscovery && group.visibility === "OPEN" && (
                <>
                  <dt className="text-stone-600">Вступление</dt>
                  <dd>Открытая группа, по заявкам</dd>
                </>
              )}
            </dl>
            {group.isOrganizer && open && !editing && (
              <Button variant="ghost" className="self-start" onClick={() => setEditing(true)}>
                Изменить правила
              </Button>
            )}
          </div>
        </Card>

        {editing && <EditGroupCard group={group} onDone={() => setEditing(false)} />}

        {group.needsAttention && group.isOrganizer && (
          <p role="alert" className="rounded-2xl bg-amber-50 p-4 text-amber-900">
            Один из участников удалил аккаунт, и его подарок может не дойти. Обсудите с группой, что делать: завершить
            обмен или отменить его и начать заново.
          </p>
        )}

        {group.drawFailed && open && (
          <p role="alert" className="rounded-2xl bg-amber-50 p-4 text-amber-900">
            Автоматическая жеребьёвка не прошла — подробности в уведомлениях и письме. Исправьте состав или запреты и
            запустите жеребьёвку вручную.
          </p>
        )}

        {group.state === "CANCELLED" && (
          <Card title="Обмен отменён">
            <p className="text-stone-700">{group.cancelReason || "Организатор отменил обмен."}</p>
          </Card>
        )}

        {afterDraw && (
          <Card title="Мой Тайный Санта">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href={`/groups/${group.id}/assignment`}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-berry-700 px-4 font-semibold text-white hover:bg-berry-800"
              >
                Кому я дарю
              </Link>
              <Link
                href="/chats"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-pine-700 bg-white px-4 font-semibold text-pine-800"
              >
                Сообщения
              </Link>
            </div>
          </Card>
        )}

        {open && <MyParticipation group={group} />}

        {group.isOrganizer && group.state === "DRAWN" && <ProgressPanel groupId={group.id} />}
        {group.isOrganizer && group.state === "DRAWN" && <CompleteGroupPanel group={group} />}
        {group.state === "COMPLETED" && <RevealsBoard groupId={group.id} />}

        {features.groupDiscovery && group.isOrganizer && group.state === "OPEN" && group.visibility === "OPEN" && (
          <JoinRequestsPanel group={group} />
        )}
        {group.isOrganizer && open && <InvitePanel groupId={group.id} />}
        {group.isOrganizer && open && group.corporate && <ImportPanel groupId={group.id} />}
        {group.isOrganizer && open && <DrawPanel group={group} />}

        <MembersList group={group} />

        {open && !group.isOrganizer && <LeaveGroupButton groupId={group.id} />}
        {open && group.isOrganizer && <CancelGroupButton groupId={group.id} />}
      </div>
    </>
  );
}

function EditGroupCard({ group, onDone }: { group: GroupDetails; onDone: () => void }) {
  const update = useUpdateGroup(group.id);
  const [defaults] = useState(() => fromGroup(group));

  return (
    <Card title="Правила группы" action={<Button variant="ghost" onClick={onDone}>Закрыть</Button>}>
      <GroupForm
        defaultValues={defaults}
        submitLabel="Сохранить"
        pending={update.isPending}
        error={update.error}
        notice="Если поменять бюджет или даты, участники получат уведомление, а их отметки «Готов» сбросятся."
        // Режим группы после создания не меняется — сервер это поле не принимает.
        onSubmit={({ corporate: _corporate, ...input }) => update.mutate(input, { onSuccess: onDone })}
      />
    </Card>
  );
}
