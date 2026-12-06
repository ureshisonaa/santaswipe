"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useGiftChats } from "@/features/gift-chat/api";
import { useNotifications } from "@/features/notifications/api";
import { cn } from "@/lib/cn";
import { features } from "@/lib/features";

interface Item {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: number;
}

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function AppNav() {
  const pathname = usePathname();
  const chats = useGiftChats(60_000);
  const notifications = useNotifications();

  const unreadChats = chats.data?.items.reduce((sum, chat) => sum + chat.unreadCount, 0) ?? 0;
  const unreadNotifications = notifications.data?.items.filter((n) => !n.readAt).length ?? 0;

  const items: Item[] = [
    { href: "/demo", label: "Знакомства", icon: icon("M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z") },
    { href: "/groups", label: "Группы", icon: icon("M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6c-2-4-6-3-6-1s3 1 6 1zm0 0c2-4 6-3 6-1s-3 1-6 1z") },
    ...(features.groupDiscovery
      ? [{ href: "/discover", label: "Компании", icon: icon("M8 4h10a2 2 0 0 1 2 2v12M4 8h10a2 2 0 0 1 2 2v10H6a2 2 0 0 1-2-2zM9 14l1.5 1.5L13 13") }]
      : []),
    { href: "/chats", label: "Сообщения", icon: icon("M4 5h16v11H9l-5 4z"), badge: unreadChats },
    {
      href: "/notifications",
      label: "События",
      icon: icon("M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"),
      badge: unreadNotifications,
    },
    { href: "/profile", label: "Профиль", icon: icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0") },
  ];

  return (
    <nav
      aria-label="Основное меню"
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur",
        "md:static md:w-56 md:shrink-0 md:border-r md:border-t-0 md:bg-white md:pb-0",
      )}
    >
      <Link href="/groups" className="hidden px-5 py-6 text-lg font-bold text-berry-700 md:block">
        SantaSwipe
      </Link>
      <ul className="grid md:flex md:flex-col md:gap-1 md:px-3" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium",
                  "md:min-h-11 md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-3 md:text-sm",
                  active ? "text-berry-700 md:bg-berry-50" : "text-stone-600 hover:text-stone-900 md:hover:bg-stone-50",
                )}
              >
                <span className="relative">
                  {item.icon}
                  {item.badge ? (
                    <span className="absolute -right-2 -top-1 min-w-5 rounded-full bg-berry-700 px-1 text-center text-[11px] leading-5 text-white">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  ) : null}
                </span>
                <span>
                  {item.label}
                  {item.badge ? <span className="sr-only">, непрочитанных: {item.badge}</span> : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
