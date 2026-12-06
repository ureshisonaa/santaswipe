import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { meKey, useMe } from "@/features/auth/api";
import { apiFetch } from "@/lib/api/client";
import type { Dictionaries, Me, MeWithQuestionnaire, Questionnaire } from "@/lib/api/contract";

export function useDictionaries() {
  return useQuery({
    queryKey: ["dictionaries"],
    queryFn: () => apiFetch<Dictionaries>("/dictionaries"),
    // Справочники меняются редко, перечитывать их на каждом экране незачем.
    staleTime: 60 * 60 * 1000,
  });
}

/** Анкета текущего пользователя из уже загруженного GET /me. */
export function useMyQuestionnaire() {
  const me = useMe();
  return { ...me, questionnaire: (me.data as MeWithQuestionnaire | undefined)?.questionnaire };
}

export function useSaveQuestionnaire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Questionnaire) =>
      apiFetch<Me>("/me/profile", { method: "PATCH", body: input }),
    onSuccess: (me) => {
      if (me) queryClient.setQueryData(meKey, me);
      // Лента зависит от интересов и города: после правки анкеты — заново.
      void queryClient.invalidateQueries({ queryKey: meKey });
      return queryClient.invalidateQueries({ queryKey: ["discovery"] });
    },
  });
}
