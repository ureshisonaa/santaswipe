"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ErrorState, InlineError, Loading } from "@/components/States";
import type { GiftChatSummary } from "@/lib/api/contract";
import { errorMessage } from "@/lib/api/errors";
import { newClientId } from "@/lib/ids";
import { useBlockChat, useGiftChats, useGiftMessages, useMarkChatRead, useSendGiftMessage } from "./api";
import { chatTitle } from "./labels";
import { MESSAGE_MAX_LENGTH, mergeMessages, newestMessageId, type PendingMessage } from "./messages";
import { MessageBubble } from "./MessageBubble";

export function ChatThreadScreen({ handle }: { handle: string }) {
  const chats = useGiftChats();
  const chat = chats.data?.items.find((c) => c.handle === handle);

  if (chats.isPending) return <Loading />;
  if (chats.isError) return <ErrorState error={chats.error} onRetry={() => chats.refetch()} />;
  if (!chat) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-stone-700">Чат не найден. Возможно, ссылка устарела.</p>
        <Link href="/chats" className="font-semibold text-pine-800 underline">
          Все сообщения
        </Link>
      </div>
    );
  }
  return <ChatThread chat={chat} />;
}

function ChatThread({ chat }: { chat: GiftChatSummary }) {
  const active = chat.status === "active";
  const messages = useGiftMessages(chat.handle, active);
  const send = useSendGiftMessage(chat.handle);
  const markRead = useMarkChatRead(chat.handle);
  const [pending, setPending] = useState<PendingMessage[]>([]);

  const pages = useMemo(() => messages.data?.pages.map((p) => p.items) ?? [], [messages.data]);
  const display = useMemo(() => mergeMessages(pages, pending), [pages, pending]);
  const newestId = newestMessageId(pages);

  useMarkReadWhenSeen(newestId, (id) => markRead.mutate(id));
  const { listRef, endRef } = useStickToBottom(display.length);

  function deliver(message: PendingMessage) {
    send.mutate(
      { body: message.body, clientMessageId: message.clientMessageId },
      {
        onSuccess: () => setPending((list) => list.filter((p) => p.clientMessageId !== message.clientMessageId)),
        onError: () =>
          setPending((list) =>
            list.map((p) => (p.clientMessageId === message.clientMessageId ? { ...p, failed: true } : p)),
          ),
      },
    );
  }

  function submit(body: string) {
    const message: PendingMessage = {
      clientMessageId: newClientId(),
      body,
      createdAt: new Date().toISOString(),
      failed: false,
    };
    setPending((list) => [...list, message]);
    deliver(message);
  }

  function retry(message: PendingMessage) {
    // Тот же clientMessageId: если первая попытка всё же дошла, сервер не создаст дубль.
    setPending((list) => list.map((p) => (p.clientMessageId === message.clientMessageId ? { ...p, failed: false } : p)));
    deliver({ ...message, failed: false });
  }

  return (
    <div className="flex h-[calc(100dvh-9rem)] flex-col md:h-[calc(100dvh-3.5rem)]">
      <header className="flex items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div className="min-w-0">
          <Link href="/chats" className="text-sm text-pine-800 underline">
            ← Сообщения
          </Link>
          <h1 className="truncate text-xl font-bold text-stone-900">{chatTitle(chat)}</h1>
          <p className="truncate text-sm text-stone-600">{chat.groupName}</p>
        </div>
        {active && <BlockChatButton handle={chat.handle} />}
      </header>

      <div ref={listRef} className="flex flex-1 flex-col gap-3 overflow-y-auto py-4" aria-live="polite">
        {messages.hasNextPage && (
          <Button
            variant="ghost"
            className="self-center"
            onClick={() => messages.fetchNextPage()}
            loading={messages.isFetchingNextPage}
          >
            Показать раньше
          </Button>
        )}
        {messages.isPending && <Loading />}
        {messages.isError && !messages.data && <ErrorState error={messages.error} onRetry={() => messages.refetch()} />}
        {messages.data && display.length === 0 && (
          <p className="m-auto max-w-xs text-center text-stone-600">
            {chat.direction === "outgoing"
              ? "Спросите получателя о чём угодно — он не узнает, что это вы."
              : "Здесь появятся вопросы от вашего Санты. Можно написать первым."}
          </p>
        )}
        {display.map((item) =>
          item.kind === "sent" ? (
            <MessageBubble
              key={item.message.id}
              chat={chat}
              mine={item.message.mine}
              body={item.message.body}
              createdAt={item.message.createdAt}
            />
          ) : (
            <MessageBubble
              key={item.message.clientMessageId}
              chat={chat}
              mine
              body={item.message.body}
              createdAt={item.message.createdAt}
              state={item.message.failed ? "failed" : "sending"}
              onRetry={() => retry(item.message)}
            />
          ),
        )}
        <div ref={endRef} />
      </div>

      {active ? (
        <Composer onSend={submit} error={send.isError ? send.error : null} />
      ) : (
        <p className="rounded-xl bg-stone-100 p-3 text-center text-sm text-stone-700">
          {chat.status === "closed" ? "Обмен завершён, новые сообщения закрыты." : "Канал недоступен."}
        </p>
      )}
    </div>
  );
}

function Composer({ onSend, error }: { onSend: (body: string) => void; error: unknown }) {
  const [text, setText] = useState("");
  const trimmed = text.trim();
  const tooLong = text.length > MESSAGE_MAX_LENGTH;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!trimmed || tooLong) return;
    onSend(trimmed);
    setText("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // На телефоне Enter переносит строку, поэтому отправка — по Ctrl/Cmd+Enter или кнопкой.
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) submit();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-1 border-t border-stone-200 pt-3">
      {error ? <p role="alert" className="text-sm text-berry-700">{errorMessage(error)}</p> : null}
      <div className="flex items-end gap-2">
        <label htmlFor="message" className="sr-only">
          Сообщение
        </label>
        <textarea
          id="message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          rows={2}
          placeholder="Сообщение"
          aria-invalid={tooLong}
          className="min-h-11 flex-1 resize-none rounded-xl border border-stone-300 bg-white px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-pine-700"
        />
        <Button type="submit" disabled={!trimmed || tooLong}>
          Отправить
        </Button>
      </div>
      {text.length > MESSAGE_MAX_LENGTH - 200 && (
        <p className={tooLong ? "text-sm text-berry-700" : "text-sm text-stone-500"}>
          {text.length} / {MESSAGE_MAX_LENGTH}
        </p>
      )}
    </form>
  );
}

function BlockChatButton({ handle }: { handle: string }) {
  const block = useBlockChat(handle);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" className="shrink-0 text-sm text-stone-600" onClick={() => setOpen(true)}>
        Заблокировать
      </Button>
      <ConfirmDialog
        open={open}
        title="Заблокировать собеседника?"
        confirmLabel="Заблокировать"
        danger
        loading={block.isPending}
        onClose={() => {
          setOpen(false);
          block.reset();
        }}
        onConfirm={() => block.mutate(undefined, { onSuccess: () => setOpen(false) })}
      >
        <div className="flex flex-col gap-3">
          <p>
            Этот чат закроется для обоих. Собеседник увидит только «Канал недоступен» и не узнает, что это
            сделали вы. Другие чаты и ваши группы это не затронет.
          </p>
          <InlineError error={block.error} />
        </div>
      </ConfirmDialog>
    </>
  );
}

/** Отмечаем прочитанным, только когда вкладка видна: иначе дайджест на почту не уйдёт зря. */
function useMarkReadWhenSeen(newestId: string | null, mark: (id: string) => void) {
  const lastMarked = useRef<string | null>(null);
  const markRef = useRef(mark);
  // Свежая функция без перезапуска эффекта подписки. Обновляем в эффекте, а не
  // при рендере: рендер должен оставаться чистым.
  useEffect(() => {
    markRef.current = mark;
  }, [mark]);

  useEffect(() => {
    function tryMark() {
      if (!newestId || newestId === lastMarked.current) return;
      if (document.visibilityState !== "visible") return;
      lastMarked.current = newestId;
      markRef.current(newestId);
    }
    tryMark();
    document.addEventListener("visibilitychange", tryMark);
    return () => document.removeEventListener("visibilitychange", tryMark);
  }, [newestId]);
}

/** Прокручиваем вниз при новых сообщениях, если человек и так был внизу. */
function useStickToBottom(count: number) {
  const listRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const wasAtBottom = useRef(true);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const onScroll = () => {
      wasAtBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
    };
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => list.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    if (wasAtBottom.current) endRef.current?.scrollIntoView({ block: "end" });
  }, [count]);

  return { listRef, endRef };
}
