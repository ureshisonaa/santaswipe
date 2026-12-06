import { QueryCache, QueryClient } from "@tanstack/react-query";
import { ApiError } from "./api/client";

declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: {
      /** Запрос можно делать без входа: 401 не уводит на страницу логина. */
      allowAnonymous?: boolean;
    };
  }
}

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

export function createQueryClient(onSessionExpired: () => void): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError(error, query) {
        if (query.meta?.allowAnonymous) return;
        if (error instanceof ApiError && error.status === 401) onSessionExpired();
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        retry: shouldRetry,
        refetchOnWindowFocus: true,
      },
      mutations: { retry: false },
    },
  });
}
