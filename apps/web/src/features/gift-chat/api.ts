import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { GiftChatSummary, GiftMessage, Page } from "@/lib/api/contract";

export const chatKeys = {
  list: ["gift-chats"] as const,
  messages: (handle: string) => ["gift-chats", handle, "messages"] as const,
};

const PAGE_SIZE = 30;
const POLL_MS = 3_000;

export function useGiftChats(refetchInterval: number | false = false) {
  return useQuery({
    queryKey: chatKeys.list,
    queryFn: () => apiFetch<Page<GiftChatSummary>>("/gift-chats"),
    refetchInterval,
  });
}

/**
 * История чата курсором по 30 сообщений плюс опрос раз в 3 секунды, пока
 * вкладка видна. TanStack Query сам ставит опрос на паузу в скрытой вкладке
 * (refetchIntervalInBackground по умолчанию false) и дочитывает при возврате
 * сети, так что отдельный код для этого не нужен.
 */
export function useGiftMessages(handle: string, poll: boolean) {
  return useInfiniteQuery({
    queryKey: chatKeys.messages(handle),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<GiftMessage>>(
        `/gift-chats/${encodeURIComponent(handle)}/messages?${params}`,
        { signal },
      );
    },
    getNextPageParam: (last) => last.nextCursor,
    // Опрос перечитывает все загруженные страницы. maxPages здесь не подходит:
    // при догрузке старых сообщений он выбросил бы самую новую страницу,
    // и новые сообщения перестали бы приходить.
    refetchInterval: poll ? POLL_MS : false,
  });
}

export function useSendGiftMessage(handle: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { body: string; clientMessageId: string }) =>
      apiFetch<GiftMessage>(`/gift-chats/${encodeURIComponent(handle)}/messages`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.messages(handle) }),
  });
}

export function useMarkChatRead(handle: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (lastMessageId: string) =>
      apiFetch<void>(`/gift-chats/${encodeURIComponent(handle)}/read`, {
        method: "POST",
        body: { lastMessageId },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.list }),
  });
}

export function useBlockChat(handle: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<void>(`/gift-chats/${encodeURIComponent(handle)}/block`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.list }),
  });
}
