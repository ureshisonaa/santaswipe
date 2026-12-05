import { z } from "zod";

export const MESSAGE_MAX_LENGTH = 2000;
export const MESSAGES_PAGE_SIZE = 30;

export type ChatDirection = "outgoing" | "incoming";
export type ChatStatus = "active" | "closed" | "unavailable";

export interface GiftChatSummary {
  handle: string;
  direction: ChatDirection;
  groupId: string;
  groupName: string;
  /** Имя получателя — только в исходящем чате. Во входящем всегда null. */
  recipientName: string | null;
  unreadCount: number;
  lastMessageAt: string | null;
  status: ChatStatus;
  blockedByMe: boolean;
}

/** Сообщение без автора: сторона определяется полем mine. */
export interface GiftMessage {
  id: string;
  clientMessageId: string | null;
  body: string;
  createdAt: string;
  mine: boolean;
}

export const sendMessageSchema = z
  .object({
    clientMessageId: z.string().min(1).max(64),
    body: z.string().trim().min(1, "Пустое сообщение").max(MESSAGE_MAX_LENGTH),
  })
  .strict();

export const markReadSchema = z.object({ lastMessageId: z.uuid() }).strict();

export const messagesQuerySchema = z.object({
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(MESSAGES_PAGE_SIZE),
});
