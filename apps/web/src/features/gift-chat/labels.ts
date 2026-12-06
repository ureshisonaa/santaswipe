import type { GiftChatSummary } from "@/lib/api/contract";

/**
 * Подписи в анонимном чате. Во входящем чате имени собеседника нет вовсе —
 * даже если сервер по ошибке пришлёт recipientName, мы его не покажем.
 */
export function chatTitle(chat: Pick<GiftChatSummary, "direction" | "recipientName">): string {
  if (chat.direction === "incoming") return "Ваш Санта";
  return chat.recipientName ?? "Получатель";
}

export function authorLabel(
  chat: Pick<GiftChatSummary, "direction" | "recipientName">,
  mine: boolean,
): string {
  if (mine) return "Вы";
  return chatTitle(chat);
}
