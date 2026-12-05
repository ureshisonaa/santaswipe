import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Card({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5", className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold text-stone-900">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageTitle({ children, back }: { children: ReactNode; back?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col gap-2">
      {back}
      <h1 className="text-2xl font-bold text-stone-900">{children}</h1>
    </div>
  );
}
