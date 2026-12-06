"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { Field, Select } from "@/components/Field";
import { EmptyState, ErrorState, InlineError, Loading } from "@/components/States";
import { useExclusions, useGroup, useSaveExclusions } from "@/features/groups/api";
import type { Exclusion, GroupDetails } from "@/lib/api/contract";
import { addExclusion, optionsLeft, removeRow, toRows } from "./exclusions";

export function ExclusionsScreen({ groupId }: { groupId: string }) {
  const group = useGroup(groupId);
  const isOrganizer = group.data?.isOrganizer ?? false;
  const exclusions = useExclusions(groupId, isOrganizer);

  const back = (
    <Link href={`/groups/${groupId}`} className="text-sm text-pine-800 underline">
      ← {group.data?.name ?? "Группа"}
    </Link>
  );

  if (group.isPending) return <Loading />;
  if (group.isError) return <ErrorState error={group.error} onRetry={() => group.refetch()} />;
  if (!isOrganizer) {
    return (
      <>
        <PageTitle back={back}>Кто кому не дарит</PageTitle>
        <EmptyState title="Запреты задаёт организатор" />
      </>
    );
  }

  return (
    <>
      <PageTitle back={back}>Кто кому не дарит</PageTitle>
      {exclusions.isPending && <Loading />}
      {exclusions.isError && <ErrorState error={exclusions.error} onRetry={() => exclusions.refetch()} />}
      {exclusions.data && <ExclusionsEditor group={group.data} initial={exclusions.data.items} />}
    </>
  );
}

function ExclusionsEditor({ group, initial }: { group: GroupDetails; initial: Exclusion[] }) {
  const save = useSaveExclusions(group.id);
  const [draft, setDraft] = useState<Exclusion[]>(initial);
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [bothWays, setBothWays] = useState(true);

  const editable = group.state === "OPEN" || group.state === "DRAFT";
  const names = useMemo(() => new Map(group.members.map((m) => [m.userId, m.name])), [group.members]);
  const rows = toRows(draft);
  const memberIds = group.members.map((m) => m.userId);
  const cornered = [...optionsLeft(draft, memberIds)].filter(([, left]) => left < 2).map(([id]) => names.get(id) ?? "Участник");
  const dirty = JSON.stringify(draft) !== JSON.stringify(save.data?.items ?? initial);

  function add() {
    if (!first || !second || first === second) return;
    setDraft((current) => addExclusion(current, first, second, bothWays));
    setSecond("");
    save.reset();
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-stone-700">
        Например, пара или члены одной семьи могут не дарить друг другу. Если запретов слишком много,
        сервер не даст их сохранить: по ним можно было бы вычислить, кто кому дарит.
      </p>

      {editable && (
        <Card title="Добавить запрет">
          <div className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Кто">
                {(a11y) => (
                  <Select {...a11y} value={first} onChange={(e) => setFirst(e.target.value)}>
                    <option value="">Выберите участника</option>
                    {group.members.map((m) => (
                      <option key={m.userId} value={m.userId}>
                        {m.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Не дарит">
                {(a11y) => (
                  <Select {...a11y} value={second} onChange={(e) => setSecond(e.target.value)}>
                    <option value="">Выберите участника</option>
                    {group.members
                      .filter((m) => m.userId !== first)
                      .map((m) => (
                        <option key={m.userId} value={m.userId}>
                          {m.name}
                        </option>
                      ))}
                  </Select>
                )}
              </Field>
            </div>
            <label className="flex min-h-11 items-center gap-3 text-stone-800">
              <input
                type="checkbox"
                className="size-5 accent-pine-700"
                checked={bothWays}
                onChange={(e) => setBothWays(e.target.checked)}
              />
              В обе стороны
            </label>
            <Button variant="secondary" onClick={add} disabled={!first || !second}>
              Добавить
            </Button>
          </div>
        </Card>
      )}

      <Card title="Запреты">
        {rows.length === 0 ? (
          <p className="text-stone-600">Запретов нет — дарить можно кому угодно, кроме себя.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-stone-100">
            {rows.map((row) => (
              <li key={`${row.firstId}-${row.secondId}`} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {names.get(row.firstId) ?? "Участник"} {row.mutual ? "⇄" : "→"} {names.get(row.secondId) ?? "Участник"}
                  <span className="sr-only">{row.mutual ? " (взаимно)" : " (не дарит)"}</span>
                </span>
                {editable && (
                  <Button
                    variant="ghost"
                    className="text-berry-700"
                    onClick={() => {
                      setDraft((current) => removeRow(current, row));
                      save.reset();
                    }}
                  >
                    Убрать
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {cornered.length > 0 && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          Слишком мало вариантов осталось у этих участников: {cornered.join(", ")}. Скорее всего, сервер
          не примет такие запреты.
        </p>
      )}

      <InlineError error={save.error} />
      {save.isSuccess && !dirty && <p role="status" className="text-sm text-pine-700">Запреты сохранены</p>}

      {editable && (
        <Button onClick={() => save.mutate(draft)} loading={save.isPending} disabled={!dirty}>
          Сохранить запреты
        </Button>
      )}
    </div>
  );
}
