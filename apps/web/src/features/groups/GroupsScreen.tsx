"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { Field, Input } from "@/components/Field";
import { EmptyState, ErrorState, InlineError, Loading } from "@/components/States";
import { DarynEventCard } from "@/features/showcase/DarynEventCard";
import type { GroupSummary } from "@/lib/api/contract";
import { formatDate, formatMoney, plural } from "@/lib/format";
import { useJoinByInvite, useMyGroups } from "./api";
import { StateBadge } from "./StateBadge";

export function GroupsScreen() {
  const groups = useMyGroups();

  return (
    <>
      <PageTitle>Мои группы</PageTitle>
      <div className="flex flex-col gap-4">
        <DarynEventCard />
        <Link
          href="/jury"
          className="rounded-2xl border border-pine-100 bg-pine-50 p-4 text-pine-900 hover:bg-pine-100"
        >
          <span className="block font-bold">Демо для жюри →</span>
          <span className="text-sm">
            Готовые группы для каждой функции: жеребьёвка, чат, раскрытие, корпоративный режим.
          </span>
        </Link>
        <Link
          href="/groups/new"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-berry-700 px-4 font-semibold text-white hover:bg-berry-800"
        >
          Создать группу
        </Link>

        {groups.isPending && <Loading />}
        {groups.isError && <ErrorState error={groups.error} onRetry={() => groups.refetch()} />}
        {groups.data &&
          (groups.data.items.length === 0 ? (
            <EmptyState title="Пока ни одной группы">
              Создайте свою или вступите по коду от организатора.
            </EmptyState>
          ) : (
            <ul className="flex flex-col gap-3">
              {groups.data.items.map((group) => (
                <li key={group.id}>
                  <GroupRow group={group} />
                </li>
              ))}
            </ul>
          ))}

        <JoinByCode />
      </div>
    </>
  );
}

function GroupRow({ group }: { group: GroupSummary }) {
  return (
    <Link
      href={`/groups/${group.id}`}
      className="flex flex-col gap-2 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm hover:border-pine-600"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-semibold text-stone-900">{group.name}</span>
        <StateBadge state={group.state} />
      </div>
      <span className="text-sm text-stone-600">
        {group.memberCount} {plural(group.memberCount, ["участник", "участника", "участников"])} ·{" "}
        {formatMoney(group.budgetMinor, group.currency)} · вручение {formatDate(group.giftAt)}
        {group.isOrganizer && " · вы организатор"}
      </span>
    </Link>
  );
}

function JoinByCode() {
  const router = useRouter();
  const join = useJoinByInvite();
  const [code, setCode] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = code.trim();
    if (!value) return;
    join.mutate({ code: value }, { onSuccess: ({ groupId }) => router.push(`/groups/${groupId}`) });
  }

  return (
    <Card title="Вступить по коду">
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Field label="Код приглашения">
            {(a11y) => (
              <Input
                {...a11y}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
              />
            )}
          </Field>
        </div>
        <Button type="submit" variant="secondary" loading={join.isPending} disabled={!code.trim()}>
          Вступить
        </Button>
      </form>
      <div className="mt-2">
        <InlineError error={join.error} />
      </div>
    </Card>
  );
}
