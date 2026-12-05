import type { GiftChatSummary } from "@/lib/api/contract";
import { cn } from "@/lib/cn";
import { formatMessageTime } from "@/lib/format";
import { authorLabel } from "./labels";

interface MessageBubbleProps {
  chat: Pick<GiftChatSummary, "direction" | "recipientName">;
  mine: boolean;
  body: string;
  createdAt: string;
  state?: "sending" | "failed";
  onRetry?: () => void;
}

export function MessageBubble({ chat, mine, body, createdAt, state, onRetry }: MessageBubbleProps) {
  return (
    <div className={cn("flex flex-col gap-0.5", mine ? "items-end" : "items-start")}>
      <span className="px-1 text-xs text-stone-500">{authorLabel(chat, mine)}</span>
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2",
          mine ? "rounded-br-sm bg-pine-700 text-white" : "rounded-bl-sm bg-white text-stone-900 shadow-sm",
          state === "sending" && "opacity-70",
        )}
      >
        {body}
      </div>
      <span className="px-1 text-xs text-stone-500">
        {state === "sending" && "Отправляем…"}
        {state === "failed" && (
          <>
            Не отправлено.{" "}
            <button type="button" className="font-semibold text-berry-700 underline" onClick={onRetry}>
              Повторить
            </button>
          </>
        )}
        {!state && formatMessageTime(createdAt)}
      </span>
    </div>
  );
}
