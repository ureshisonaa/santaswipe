import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiFetch } from "@/lib/api/client";
import type { LoginInput, Me, PublicProfile, RegisterInput } from "@/lib/api/contract";

export const meKey = ["me"] as const;

export function useMe(options: { allowAnonymous?: boolean } = {}) {
  return useQuery({
    queryKey: meKey,
    queryFn: () => apiFetch<Me>("/me"),
    staleTime: 60_000,
    meta: { allowAnonymous: options.allowAnonymous },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => apiFetch<void>("/auth/login", { method: "POST", body: input }),
    onSuccess: async () => {
      // Кеш мог остаться от прошлого пользователя на этом устройстве.
      queryClient.clear();
      await queryClient.fetchQuery({ queryKey: meKey, queryFn: () => apiFetch<Me>("/me") });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      await apiFetch<void>("/auth/register", { method: "POST", body: input });
      // ТЗ не уточняет, открывает ли регистрация сессию. Если нет — входим сами.
      try {
        await apiFetch<Me>("/me");
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) throw error;
        await apiFetch<void>("/auth/login", {
          method: "POST",
          body: { email: input.email, password: input.password },
        });
      }
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<void>("/auth/logout", { method: "POST" }),
    onSettled: () => {
      queryClient.clear();
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<PublicProfile>) =>
      apiFetch<Me>("/me/profile", { method: "PATCH", body: input }),
    onSuccess: (me) => {
      if (me) queryClient.setQueryData(meKey, me);
      else void queryClient.invalidateQueries({ queryKey: meKey });
    },
  });
}

export function useRequestVerification() {
  return useMutation({
    mutationFn: () => apiFetch<void>("/auth/email/request-verification", { method: "POST" }),
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) =>
      apiFetch<void>("/auth/email/verify", { method: "POST", body: { token } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: meKey }),
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<void>("/me", { method: "DELETE" }),
    onSuccess: () => queryClient.clear(),
  });
}
