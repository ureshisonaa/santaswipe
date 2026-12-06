"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { Field, Select } from "@/components/Field";
import { EmptyState, ErrorState, InlineError, Loading } from "@/components/States";
import { useDictionaries, useMyQuestionnaire } from "@/features/questionnaire/api";
import { FORMAT_LABELS } from "@/features/questionnaire/labels";
import { isQuestionnaireComplete } from "@/features/questionnaire/schema";
import {
  MEETING_FORMATS,
  type DiscoverableGroup,
  type DiscoveryFilters,
  type MeetingFormat,
  type Questionnaire,
  type SwipeDecision,
} from "@/lib/api/contract";
import { useDiscoverableGroups, useSwipeGroup } from "./api";
import { GroupCard } from "./GroupCard";
import { SwipeableCard, type SwipeableCardHandle } from "./SwipeableCard";

// Сколько карточек должно оставаться в очереди, прежде чем дочитать страницу.
const PREFETCH_AT = 3;

const linkButton = "inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold";

export function DiscoveryScreen() {
  const me = useMyQuestionnaire();

  return (
    <>
      <PageTitle>Компании</PageTitle>
      {me.isPending ? (
        <Loading />
      ) : me.questionnaire && isQuestionnaireComplete(me.questionnaire) ? (
        <Deck questionnaire={me.questionnaire} />
      ) : (
        <QuestionnairePrompt />
      )}
    </>
  );
}

function QuestionnairePrompt() {
  return (
    <Card>
      <div className="flex flex-col gap-3">
        <p className="text-stone-800">
          Расскажите, где вы живёте и чем увлекаетесь, — и мы покажем открытые группы с общими интересами. Это займёт
          пару минут.
        </p>
        <Link href="/profile/questionnaire" className={`${linkButton} bg-berry-700 text-white hover:bg-berry-800`}>
          Заполнить анкету
        </Link>
      </div>
    </Card>
  );
}

function initialFilters(q: Questionnaire): DiscoveryFilters {
  return {
    cityId: q.cityId ?? undefined,
    // «Онлайн и вживую» подходит к любой группе — фильтр по формату не нужен.
    format: q.format && q.format !== "BOTH" ? q.format : undefined,
  };
}

function Deck({ questionnaire }: { questionnaire: Questionnaire }) {
  const [filters, setFilters] = useState(() => initialFilters(questionnaire));
  const feed = useDiscoverableGroups(filters, true);
  const swipe = useSwipeGroup();
  // Карточки, по которым решение уже отправлено. Убираем их сразу, не
  // дожидаясь ответа: при ошибке карточка вернётся.
  const [decided, setDecided] = useState<ReadonlySet<string>>(new Set());
  const [announcement, setAnnouncement] = useState("");
  const swipeCard = useRef<SwipeableCardHandle>(null);

  const queue = feed.data?.pages.flatMap((page) => page.items).filter((g) => !decided.has(g.id)) ?? [];
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed;

  useEffect(() => {
    if (queue.length < PREFETCH_AT && hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [queue.length, hasNextPage, isFetchingNextPage, fetchNextPage]);

  function decide(group: DiscoverableGroup, decision: SwipeDecision) {
    setDecided((prev) => new Set(prev).add(group.id));
    swipe.mutate(
      { groupId: group.id, decision },
      {
        onSuccess: () =>
          setAnnouncement(
            decision === "LIKE"
              ? `Заявка в «${group.name}» отправлена. Ответ организатора придёт в уведомления.`
              : `«${group.name}» пропущена.`,
          ),
        onError: () =>
          setDecided((prev) => {
            const next = new Set(prev);
            next.delete(group.id);
            return next;
          }),
      },
    );
  }

  const top = queue[0];
  const filtered = Boolean(filters.cityId || filters.format);

  return (
    <div className="flex flex-col gap-4">
      <Filters value={filters} onChange={setFilters} />

      <p role="status" aria-live="polite" className="min-h-6 text-sm text-pine-800">
        {announcement}
      </p>
      <InlineError error={swipe.error} />

      {feed.isPending ? (
        <Loading label="Подбираем группы…" />
      ) : feed.isError ? (
        <ErrorState error={feed.error} onRetry={() => feed.refetch()} />
      ) : !top ? (
        isFetchingNextPage ? (
          <Loading label="Подбираем группы…" />
        ) : (
          <EmptyState title="Пока нет подходящих групп">
            <p>Попробуйте другой город или формат — или соберите свою компанию.</p>
            <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
              {filtered && (
                <Button variant="secondary" onClick={() => setFilters({})}>
                  Сбросить фильтры
                </Button>
              )}
              <Link href="/groups/new?open=1" className={`${linkButton} bg-berry-700 text-white hover:bg-berry-800`}>
                Создать открытую группу
              </Link>
            </div>
          </EmptyState>
        )
      ) : (
        <>
          <div className="relative">
            {/* Следующая карточка выглядывает снизу: видно, что лента не кончилась. */}
            {queue[1] && (
              <div
                aria-hidden
                className="absolute inset-x-3 -bottom-2 h-full rounded-3xl border border-stone-200 bg-white"
              />
            )}
            <SwipeableCard
              ref={swipeCard}
              key={top.id}
              label={top.name}
              disabled={swipe.isPending}
              onDecide={(decision) => decide(top, decision)}
            >
              <GroupCard group={top} />
            </SwipeableCard>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-3">
            <Button variant="secondary" disabled={swipe.isPending} onClick={() => swipeCard.current?.swipe("SKIP")}>
              Пропустить
            </Button>
            <Button disabled={swipe.isPending} onClick={() => swipeCard.current?.swipe("LIKE")}>
              Хочу вступить
            </Button>
          </div>
          <p className="text-center text-sm text-stone-600">
            Смахните карточку вправо или влево. С клавиатуры — стрелки → и ←.
            <br />
            Заявка — ещё не вступление: решение принимает организатор.
          </p>
        </>
      )}
    </div>
  );
}

function Filters({ value, onChange }: { value: DiscoveryFilters; onChange: (value: DiscoveryFilters) => void }) {
  const dictionaries = useDictionaries();

  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Город">
        {(a11y) => (
          <Select
            {...a11y}
            value={value.cityId ?? ""}
            onChange={(e) => onChange({ ...value, cityId: e.target.value || undefined })}
          >
            <option value="">Любой</option>
            {dictionaries.data?.cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Формат">
        {(a11y) => (
          <Select
            {...a11y}
            value={value.format ?? ""}
            onChange={(e) => onChange({ ...value, format: (e.target.value || undefined) as MeetingFormat | undefined })}
          >
            <option value="">Любой</option>
            {MEETING_FORMATS.filter((f) => f !== "BOTH").map((format) => (
              <option key={format} value={format}>
                {FORMAT_LABELS[format]}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </div>
  );
}
