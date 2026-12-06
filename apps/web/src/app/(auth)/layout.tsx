import { Brand } from "@/components/Brand";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-shell">
      <Brand />
      <div className="auth-panel">{children}</div>
      <p className="auth-note">Чуть ближе к подаркам, которые радуют.</p>
    </main>
  );
}
