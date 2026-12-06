"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState, ErrorState, InlineError, Loading } from "@/components/States";
import { useGroup, useMarkBought, useMarkReceived, useMyAssignment, useReveal } from "@/features/groups/api";
import type { GroupDetails, MyAssignment, Wishlist } from "@/lib/api/contract";
import { formatMoney } from "@/lib/format";
import { safeExternalUrl } from "@/lib/navigation";

export function AssignmentScreen({ groupId }: { groupId: string }) {
  const group = useGroup(groupId);
  const drawn = group.data?.state === "DRAWN" || group.data?.state === "COMPLETED";
  const assignment = useMyAssignment(groupId, drawn);

  const back = (
    <Link href={`/groups/${groupId}`} className="text-sm text-pine-800 underline">
      ← {group.data?.name ?? "Группа"}
    </Link>
  );

  if (group.isPending) return <Loading />;
  if (group.isError) return <ErrorState error={group.error} onRetry={() => group.refetch()} />;

  if (!drawn) {
    return (
      <>
        <PageTitle back={back}>Кому я дарю</PageTitle>
        <EmptyState title="Жеребьёвки ещё не было">Когда организатор её проведёт, здесь появится ваш получатель.</EmptyState>
      </>
    );
  }

  return (
    <>
      <PageTitle back={back}>Кому я дарю</PageTitle>
      {assignment.isPending && <Loading />}
      {assignment.isError && <ErrorState error={assignment.error} onRetry={() => assignment.refetch()} />}
      {assignment.data && <AssignmentContent group={group.data} assignment={assignment.data} />}
    </>
  );
}

function canReveal(group: GroupDetails) {
  return group.state === "COMPLETED" || Date.now() >= Date.parse(group.giftAt);
}

function AssignmentContent({ group, assignment }: { group: GroupDetails; assignment: MyAssignment }) {
  const { outgoing, incoming } = assignment;
  const bought = useMarkBought(group.id);
  const received = useMarkReceived(group.id);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <div className="flex items-center gap-4">
          <Avatar preset={outgoing.recipient.avatarPreset} size="lg" />
          <div>
            <p className="text-sm text-stone-600">Вы дарите подарок</p>
            <p className="text-xl font-bold text-stone-900">{outgoing.recipient.name}</p>
            <p className="text-sm text-stone-600">Бюджет — {formatMoney(group.budgetMinor, group.currency)}</p>
          </div>
        </div>
        <Link
          href={`/chats/${encodeURIComponent(outgoing.chatHandle)}`}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-pine-700 bg-white px-4 font-semibold text-pine-800 hover:bg-pine-50"
        >
          Написать анонимно
        </Link>
      </Card>

      <WishlistView wishlist={outgoing.wishlist} name={outgoing.recipient.name} />

      <Card title="Подарок для получателя">
        {outgoing.boughtAt ? (
          <p className="text-pine-700">✓ Вы отметили, что подарок куплен.</p>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-stone-700">Организатор увидит только общее число купленных подарков, без имён.</p>
            <InlineError error={bought.error} />
            <Button onClick={() => bought.mutate()} loading={bought.isPending}>
              Подарок куплен
            </Button>
          </div>
        )}
      </Card>

      <Card title="Подарок для меня">
        <div className="flex flex-col gap-3">
          {incoming.santa ? (
            <div className="flex items-center gap-3">
              <Avatar preset={incoming.santa.avatarPreset} />
              <p>
                Ваш Санта — <span className="font-semibold">{incoming.santa.name}</span>
              </p>
            </div>
          ) : (
            <p className="text-stone-700">Кто ваш Санта — секрет, пока он сам не решит раскрыться.</p>
          )}
          <Link
            href={`/chats/${encodeURIComponent(incoming.chatHandle)}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-pine-700 bg-white px-4 font-semibold text-pine-800 hover:bg-pine-50"
          >
            Чат с моим Сантой
          </Link>
          {incoming.receivedAt ? (
            <p className="text-pine-700">✓ Вы отметили, что подарок получен.</p>
          ) : (
            <>
              <InlineError error={received.error} />
              <Button variant="secondary" onClick={() => received.mutate()} loading={received.isPending}>
                Подарок получен
              </Button>
            </>
          )}
        </div>
      </Card>

      {canReveal(group) && <RevealCard group={group} assignment={assignment} />}
    </div>
  );
}

function WishlistView({ wishlist, name }: { wishlist: Wishlist; name: string }) {
  const empty = wishlist.items.length === 0 && !wishlist.avoidText && !wishlist.sizes;
  return (
    <Card title={`Вишлист: ${name}`}>
      {empty ? (
        <p className="text-stone-600">Вишлист пока пустой. Спросите в чате, что порадует.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {wishlist.items.length > 0 && (
            <ul className="flex flex-col gap-2">
              {wishlist.items.map((item, index) => {
                const url = safeExternalUrl(item.url);
                return (
                  <li key={item.id ?? index} className="rounded-xl bg-stone-50 p-3">
                    <p className="font-medium text-stone-900">{item.title}</p>
                    {item.comment && <p className="text-sm text-stone-700">{item.comment}</p>}
                    {url && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="mt-1 inline-block break-all text-sm text-pine-800 underline"
                      >
                        {new URL(url).hostname}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {wishlist.avoidText && (
            <div>
              <p className="text-sm font-semibold text-berry-800">Не дарить</p>
              <p className="whitespace-pre-line text-stone-800">{wishlist.avoidText}</p>
            </div>
          )}
          {wishlist.sizes && (
            <div>
              <p className="text-sm font-semibold text-stone-700">Размеры</p>
              <p className="text-stone-800">{wishlist.sizes}</p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function RevealCard({ group, assignment }: { group: GroupDetails; assignment: MyAssignment }) {
  const reveal = useReveal(group.id);
  const [open, setOpen] = useState(false);
  const [publish, setPublish] = useState(false);
  const { revealedAt, publishedAt, recipient } = assignment.outgoing;

  if (revealedAt) {
    return (
      <Card title="Раскрытие">
        <p className="text-stone-700">
          {recipient.name} знает, что вы — Санта.
          {publishedAt ? " Ваша пара показана всей группе." : " Группе вы не показаны."}
        </p>
      </Card>
    );
  }

  return (
    <Card title="Раскрыть себя">
      <p className="text-stone-700">
        Можно признаться получателю, что Сантой были вы. Без вашего решения никто ничего не узнает.
      </p>
      <Button className="mt-3" onClick={() => setOpen(true)}>
        Раскрыть себя
      </Button>

      <ConfirmDialog
        open={open}
        title="Раскрыть себя?"
        confirmLabel="Раскрыть"
        loading={reveal.isPending}
        onClose={() => {
          setOpen(false);
          reveal.reset();
        }}
        onConfirm={() => reveal.mutate(publish, { onSuccess: () => setOpen(false) })}
      >
        <div className="flex flex-col gap-3">
          <p>{recipient.name} увидит ваше имя. Отменить это будет нельзя.</p>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-pine-700"
              checked={publish}
              onChange={(e) => setPublish(e.target.checked)}
            />
            <span>Показать нашу пару всей группе на экране «Кто кому дарил»</span>
          </label>
          <InlineError error={reveal.error} />
        </div>
      </ConfirmDialog>
    </Card>
  );
}
