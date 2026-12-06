"use client";

import Link from "next/link";
import { PageTitle } from "@/components/Card";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { DarynEventCard } from "@/features/showcase/DarynEventCard";
import type { AppNotification } from "@/lib/api/contract";
import { cn } from "@/lib/cn";
import { formatMessageTime } from "@/lib/format";
import { safeNextPath } from "@/lib/navigation";
import { useMarkNotificationRead, useNotifications } from "./api";

export function NotificationsScreen() {
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();

  return (
    <>
      <PageTitle>Уведомления</PageTitle>
      <div className="mb-4">
        <DarynEventCard />
      </div>
      {notifications.isPending && <Loading />}
      {notifications.isError && <ErrorState error={notifications.error} onRetry={() => notifications.refetch()} />}
      {notifications.data &&
        (notifications.data.items.length === 0 ? (
          <EmptyState title="Пока тихо">Здесь появятся новости о жеребьёвке, сообщениях и датах вручения.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-2">
            {notifications.data.items.map((n) => (
              <li key={n.id}>
                <NotificationRow notification={n} onOpen={() => !n.readAt && markRead.mutate(n.id)} />
              </li>
            ))}
          </ul>
        ))}
    </>
  );
}

function NotificationRow({ notification, onOpen }: { notification: AppNotification; onOpen: () => void }) {
  const unread = !notification.readAt;
  const content = (
    <>
      <span className="flex items-start justify-between gap-3">
        <span className={cn("text-stone-900", unread && "font-semibold")}>
          {unread && <span className="sr-only">Новое: </span>}
          {notification.title}
        </span>
        <span className="shrink-0 text-xs text-stone-500">{formatMessageTime(notification.createdAt)}</span>
      </span>
      {notification.body && <span className="text-sm text-stone-700">{notification.body}</span>}
    </>
  );
  const className = cn(
    "flex w-full flex-col gap-1 rounded-2xl border p-3 text-left",
    unread ? "border-berry-200 bg-berry-50" : "border-stone-200 bg-white",
  );

  // Ссылку уведомления пропускаем через ту же проверку, что и next: только пути сайта.
  const href = notification.link ? safeNextPath(notification.link, "") : "";

  return href ? (
    <Link href={href} onClick={onOpen} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onOpen} className={className}>
      {content}
    </button>
  );
}
