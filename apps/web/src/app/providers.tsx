"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { loginHref } from "@/lib/navigation";
import { createQueryClient } from "@/lib/query-client";

const PUBLIC_PREFIXES = ["/login", "/register", "/verify-email"];

function goToLogin() {
  const { pathname, search } = window.location;
  if (PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return;
  window.location.assign(loginHref(pathname + search));
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => createQueryClient(goToLogin));
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
