import { useMutation, useQueryClient } from "@tanstack/react-query";
import { groupKeys } from "@/features/groups/api";
import { apiFetch } from "@/lib/api/client";
import type { DemoScenario } from "@/lib/api/contract";

/** Создаёт готовую демо-группу с ботами на нужном этапе обмена. */
export function useDemoScenario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (scenario: DemoScenario) =>
      apiFetch<{ groupId: string }>("/demo/scenarios", {
        method: "POST",
        body: { scenario },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.all }),
  });
}
