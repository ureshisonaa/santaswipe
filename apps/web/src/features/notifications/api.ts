import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { AppNotification, Page } from "@/lib/api/contract";

export const notificationKeys = { list: ["notifications"] as const };

export function useNotifications() {
  return useQuery({
    queryKey: notificationKeys.list,
    queryFn: () => apiFetch<Page<AppNotification>>("/notifications?limit=50"),
    refetchInterval: 60_000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/notifications/${encodeURIComponent(id)}/read`, { method: "POST" }),
    onMutate: (id) => {
      queryClient.setQueryData<Page<AppNotification>>(notificationKeys.list, (page) =>
        page
          ? {
              ...page,
              items: page.items.map((n) =>
                n.id === id && !n.readAt ? { ...n, readAt: new Date().toISOString() } : n,
              ),
            }
          : page,
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.list }),
  });
}
