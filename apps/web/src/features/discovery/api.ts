import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { groupKeys } from "@/features/groups/api";
import { apiFetch } from "@/lib/api/client";
import type { DiscoverableGroup, DiscoveryFilters, Page, SwipeDecision, SwipeResult } from "@/lib/api/contract";

export const discoveryKeys = {
  all: ["discovery"] as const,
  groups: (filters: DiscoveryFilters) => ["discovery", "groups", filters] as const,
};

const PAGE_SIZE = 20;

export function useDiscoverableGroups(filters: DiscoveryFilters, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: discoveryKeys.groups(filters),
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
      if (filters.cityId) params.set("cityId", filters.cityId);
      if (filters.format) params.set("format", filters.format);
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<DiscoverableGroup>>(`/discovery/groups?${params}`);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    enabled,
    // Лента — это очередь: перечитывание при фокусе вкладки вернуло бы
    // карточки, которые человек только что пролистал.
    refetchOnWindowFocus: false,
  });
}

/**
 * Решение по карточке группы. LIKE на сервере создаёт заявку той же
 * транзакцией; повторный LIKE возвращает ту же заявку, а не ошибку.
 */
export function useSwipeGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { groupId: string; decision: SwipeDecision }) =>
      apiFetch<SwipeResult>("/swipes", {
        method: "POST",
        body: { targetGroupId: input.groupId, decision: input.decision },
      }),
    onSuccess: (_result, input) => {
      if (input.decision === "LIKE") void queryClient.invalidateQueries({ queryKey: groupKeys.all, exact: true });
    },
  });
}
