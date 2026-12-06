"use client";

import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { PageTitle } from "@/components/Card";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { SiteMessages } from "@/features/showcase/SiteMessages";
import type { GiftChatSummary } from "@/lib/api/contract";
import { formatMessageTime } from "@/lib/format";
import { useGiftChats } from "./api";
import { chatTitle } from "./labels";

export function ChatsScreen() {
  const chats = useGiftChats(15_000);

  if (chats.isPending) return <Loading />;
  if (chats.isError) return <ErrorState error={chats.error} onRetry={() => chats.refetch()} />;

  const outgoing = chats.data.items.filter((c) => c.direction === "outgoing");
  const incoming = chats.data.items.filter((c) => c.direction === "incoming");

  return (
    <>
      <PageTitle>Сообщения</PageTitle>
      <SiteMessages />
      {chats.data.items.length === 0 ? (
        <EmptyState title="Чатов пока нет">Они появятся после жеребьёвки в любой из ваших групп.</EmptyState>
      ) : (
        <div className="flex flex-col gap-6">
          <ChatSection title="Я — Санта" hint="Здесь вас не видят: получатель знает только, что пишет его Санта." chats={outgoing} />
          <ChatSection title="Мой Санта" hint="Кто вам пишет — секрет до вручения." chats={incoming} />
        </div>
      )}
    </>
  );
}

function ChatSection({ title, hint, chats }: { title: string; hint: string; chats: GiftChatSummary[] }) {
  if (chats.length === 0) return null;
  return (
    <section>
      <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
      <p className="mb-2 text-sm text-stone-600">{hint}</p>
      <ul className="flex flex-col gap-2">
        {chats.map((chat) => (
          <li key={chat.handle}>
            <Link
              href={`/chats/${encodeURIComponent(chat.handle)}`}
              className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 hover:border-pine-600"
            >
              <Avatar preset={null} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold text-stone-900">{chatTitle(chat)}</span>
                <span className="truncate text-sm text-stone-600">
                  {chat.groupName}
                  {chat.status === "closed" && " · обмен завершён"}
                  {chat.status === "unavailable" && " · канал недоступен"}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                {chat.lastMessageAt && <span className="text-xs text-stone-500">{formatMessageTime(chat.lastMessageAt)}</span>}
                {chat.unreadCount > 0 && (
                  <span className="min-w-6 rounded-full bg-berry-700 px-1.5 text-center text-xs leading-6 text-white">
                    {chat.unreadCount}
                    <span className="sr-only"> непрочитанных</span>
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
