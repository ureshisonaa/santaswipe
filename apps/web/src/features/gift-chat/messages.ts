import type { GiftMessage } from "@/lib/api/contract";

export interface PendingMessage {
  clientMessageId: string;
  body: string;
  createdAt: string;
  failed: boolean;
}

export type DisplayMessage =
  | { kind: "sent"; message: GiftMessage }
  | { kind: "pending"; message: PendingMessage };

function byTime(a: GiftMessage, b: GiftMessage) {
  const diff = Date.parse(a.createdAt) - Date.parse(b.createdAt);
  return diff !== 0 ? diff : a.id.localeCompare(b.id);
}

/**
 * Сервер отдаёт страницы от новых к старым. На экране нужен обратный порядок,
 * без дублей (опрос может вернуть то же сообщение дважды) и без локальных
 * черновиков, которые сервер уже принял.
 */
export function mergeMessages(pages: GiftMessage[][], pending: PendingMessage[]): DisplayMessage[] {
  const byId = new Map<string, GiftMessage>();
  for (const page of pages) {
    for (const message of page) byId.set(message.id, message);
  }

  const sent = [...byId.values()].sort(byTime);
  const accepted = new Set(sent.map((m) => m.clientMessageId).filter(Boolean));

  return [
    ...sent.map((message) => ({ kind: "sent" as const, message })),
    ...pending
      .filter((p) => !accepted.has(p.clientMessageId))
      .map((message) => ({ kind: "pending" as const, message })),
  ];
}

export function newestMessageId(pages: GiftMessage[][]): string | null {
  let newest: GiftMessage | null = null;
  for (const page of pages) {
    for (const message of page) {
      if (!newest || byTime(message, newest) > 0) newest = message;
    }
  }
  return newest?.id ?? null;
}

export const MESSAGE_MAX_LENGTH = 2000;
