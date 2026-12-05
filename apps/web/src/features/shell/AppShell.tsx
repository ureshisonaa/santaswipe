"use client";

import type { ReactNode } from "react";
import { ErrorState, Loading } from "@/components/States";
import { useMe } from "@/features/auth/api";
import { ApiError } from "@/lib/api/client";
import { AppNav } from "./AppNav";

export function AppShell({ children }: { children: ReactNode }) {
  const me = useMe();

  if (me.isPending) return <Loading />;

  if (me.isError) {
    // На 401 провайдер уже уводит на страницу входа.
    if (me.error instanceof ApiError && me.error.status === 401) return <Loading label="Переходим ко входу…" />;
    return (
      <main className="mx-auto max-w-md p-5">
        <ErrorState error={me.error} onRetry={() => me.refetch()} />
      </main>
    );
  }

  return (
    <div className="md:flex md:min-h-dvh">
      <AppNav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-5 sm:px-6 md:pb-10">{children}</main>
    </div>
  );
}
