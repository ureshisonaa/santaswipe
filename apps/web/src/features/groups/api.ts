import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type {
  Exclusion,
  GroupDetails,
  GroupInput,
  GroupSummary,
  ImportedInvite,
  ImportResult,
  Invite,
  JoinRequest,
  MyAssignment,
  Page,
  Progress,
  RevealPair,
  Wishlist,
} from "@/lib/api/contract";

export const groupKeys = {
  all: ["groups"] as const,
  detail: (id: string) => ["groups", id] as const,
  wishlist: (id: string) => ["groups", id, "wishlist"] as const,
  exclusions: (id: string) => ["groups", id, "exclusions"] as const,
  assignment: (id: string) => ["groups", id, "assignment"] as const,
  progress: (id: string) => ["groups", id, "progress"] as const,
  reveals: (id: string) => ["groups", id, "reveals"] as const,
  joinRequests: (id: string) => ["groups", id, "join-requests"] as const,
  imported: (id: string) => ["groups", id, "imported"] as const,
};

export function useMyGroups() {
  return useQuery({
    queryKey: groupKeys.all,
    queryFn: () => apiFetch<Page<GroupSummary>>("/groups?limit=50"),
  });
}

export function useGroup(groupId: string) {
  return useQuery({
    queryKey: groupKeys.detail(groupId),
    queryFn: () => apiFetch<GroupDetails>(`/groups/${encodeURIComponent(groupId)}`),
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: GroupInput) =>
      apiFetch<GroupDetails>("/groups", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.all }),
  });
}

export function useUpdateGroup(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<GroupInput>) =>
      apiFetch<GroupDetails>(`/groups/${encodeURIComponent(groupId)}`, {
        method: "PATCH",
        body: input,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.all }),
  });
}

export function useCreateInvite(groupId: string) {
  return useMutation({
    mutationFn: () =>
      apiFetch<Invite>(`/groups/${encodeURIComponent(groupId)}/invites`, { method: "POST" }),
  });
}

/** Вступление по ссылке (token) или по коду, введённому руками (code). */
export function useJoinByInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { token: string } | { code: string }) =>
      apiFetch<{ groupId: string }>("/groups/join-by-invite", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.all }),
  });
}

export function useLeaveGroup(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<void>(`/groups/${encodeURIComponent(groupId)}/members/me`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: groupKeys.detail(groupId) });
      return queryClient.invalidateQueries({ queryKey: groupKeys.all, exact: true });
    },
  });
}

export function useWishlist(groupId: string) {
  return useQuery({
    queryKey: groupKeys.wishlist(groupId),
    queryFn: () => apiFetch<Wishlist>(`/groups/${encodeURIComponent(groupId)}/wishlist`),
  });
}

export function useSaveWishlist(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (wishlist: Wishlist) =>
      apiFetch<Wishlist>(`/groups/${encodeURIComponent(groupId)}/wishlist`, {
        method: "PUT",
        body: wishlist,
      }),
    onSuccess: (saved, sent) => {
      queryClient.setQueryData(groupKeys.wishlist(groupId), saved ?? sent);
      return queryClient.invalidateQueries({ queryKey: groupKeys.detail(groupId), exact: true });
    },
  });
}

export function useSetReady(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ready: boolean) =>
      apiFetch<void>(`/groups/${encodeURIComponent(groupId)}/ready`, {
        method: "POST",
        body: { ready },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.detail(groupId), exact: true }),
  });
}

export function useExclusions(groupId: string, enabled: boolean) {
  return useQuery({
    queryKey: groupKeys.exclusions(groupId),
    queryFn: () =>
      apiFetch<{ items: Exclusion[] }>(`/groups/${encodeURIComponent(groupId)}/exclusions`),
    enabled,
  });
}

export function useSaveExclusions(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: Exclusion[]) =>
      apiFetch<{ items: Exclusion[] }>(`/groups/${encodeURIComponent(groupId)}/exclusions`, {
        method: "PUT",
        body: { items },
      }),
    onSuccess: (saved, sent) =>
      queryClient.setQueryData(groupKeys.exclusions(groupId), saved ?? { items: sent }),
  });
}

export function useDraw(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { confirmWarnings: boolean; idempotencyKey: string }) =>
      apiFetch<void>(`/groups/${encodeURIComponent(groupId)}/draw`, {
        method: "POST",
        body: { confirmWarnings: input.confirmWarnings },
        headers: { "idempotency-key": input.idempotencyKey },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.detail(groupId) }),
  });
}

export function useCompleteGroup(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<void>(`/groups/${encodeURIComponent(groupId)}/complete`, {
        method: "POST",
        body: { confirm: true },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.detail(groupId) }),
  });
}

export function useCancelGroup(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      apiFetch<void>(`/groups/${encodeURIComponent(groupId)}/cancel`, {
        method: "POST",
        body: { reason },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.all }),
  });
}

export function useMyAssignment(groupId: string, enabled: boolean) {
  return useQuery({
    queryKey: groupKeys.assignment(groupId),
    queryFn: () => apiFetch<MyAssignment>(`/groups/${encodeURIComponent(groupId)}/my-assignment`),
    enabled,
  });
}

export function useProgress(groupId: string, enabled: boolean) {
  return useQuery({
    queryKey: groupKeys.progress(groupId),
    queryFn: () => apiFetch<Progress>(`/groups/${encodeURIComponent(groupId)}/progress`),
    enabled,
    refetchInterval: 30_000,
  });
}

function useGiftStatus(groupId: string, kind: "bought" | "received") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<void>(`/groups/${encodeURIComponent(groupId)}/gift/${kind}`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.detail(groupId) }),
  });
}

export const useMarkBought = (groupId: string) => useGiftStatus(groupId, "bought");
export const useMarkReceived = (groupId: string) => useGiftStatus(groupId, "received");

export function useReveal(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (publishToGroup: boolean) =>
      apiFetch<void>(`/groups/${encodeURIComponent(groupId)}/reveal`, {
        method: "POST",
        body: { publishToGroup },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.detail(groupId) }),
  });
}

export function useReveals(groupId: string, enabled: boolean) {
  return useQuery({
    queryKey: groupKeys.reveals(groupId),
    queryFn: () => apiFetch<Page<RevealPair>>(`/groups/${encodeURIComponent(groupId)}/reveals`),
    enabled,
  });
}

// --- P1a: заявки в открытую группу ------------------------------------------

export function useJoinRequests(groupId: string, enabled: boolean) {
  return useQuery({
    queryKey: groupKeys.joinRequests(groupId),
    queryFn: () =>
      apiFetch<Page<JoinRequest>>(
        `/groups/${encodeURIComponent(groupId)}/join-requests?status=PENDING&limit=50`,
      ),
    enabled,
    refetchInterval: 60_000,
  });
}

/**
 * Решение организатора. Принятие сервер проверяет под блокировкой группы:
 * если места кончились или прошла жеребьёвка, придёт 409.
 */
export function useDecideJoinRequest(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { requestId: string; decision: "ACCEPT" | "REJECT" }) =>
      apiFetch<void>(
        `/groups/${encodeURIComponent(groupId)}/join-requests/${encodeURIComponent(input.requestId)}/decision`,
        { method: "POST", body: { decision: input.decision } },
      ),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: groupKeys.joinRequests(groupId) });
      return queryClient.invalidateQueries({ queryKey: groupKeys.detail(groupId), exact: true });
    },
  });
}

/** Корпоративный режим: кого пригласили импортом. */
export function useImported(groupId: string) {
  return useQuery({
    queryKey: groupKeys.imported(groupId),
    queryFn: () => apiFetch<{ items: ImportedInvite[] }>(`/groups/${encodeURIComponent(groupId)}/import`),
  });
}

export function useImportMembers(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (emails: string[]) =>
      apiFetch<ImportResult>(`/groups/${encodeURIComponent(groupId)}/import`, {
        method: "POST",
        body: { emails },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.imported(groupId) }),
  });
}
