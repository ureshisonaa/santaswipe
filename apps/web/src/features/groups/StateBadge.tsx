import type { GroupState } from "@/lib/api/contract";
import { cn } from "@/lib/cn";

const LABELS: Record<GroupState, { text: string; className: string }> = {
  DRAFT: { text: "Черновик", className: "bg-stone-100 text-stone-700" },
  OPEN: { text: "Набор участников", className: "bg-pine-50 text-pine-800" },
  DRAWN: { text: "Жеребьёвка прошла", className: "bg-berry-50 text-berry-800" },
  COMPLETED: { text: "Завершена", className: "bg-amber-50 text-amber-900" },
  CANCELLED: { text: "Отменена", className: "bg-stone-100 text-stone-600" },
};

export function StateBadge({ state }: { state: GroupState }) {
  const { text, className } = LABELS[state];
  return <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", className)}>{text}</span>;
}
