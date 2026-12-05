"use client";

import { Avatar } from "@/components/Avatar";
import { Card } from "@/components/Card";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { useReveals } from "./api";

/** Общая карта «кто кому дарил» — только пары, где Санта сам согласился на публикацию. */
export function RevealsBoard({ groupId }: { groupId: string }) {
  const reveals = useReveals(groupId, true);

  return (
    <Card title="Кто кому дарил">
      {reveals.isPending && <Loading />}
      {reveals.isError && <ErrorState error={reveals.error} onRetry={() => reveals.refetch()} />}
      {reveals.data &&
        (reveals.data.items.length === 0 ? (
          <EmptyState title="Пока никто не раскрылся">
            Санты сами решают, показывать ли себя всей группе.
          </EmptyState>
        ) : (
          <ul className="flex flex-col gap-2">
            {reveals.data.items.map((pair, index) => (
              <li key={index} className="flex items-center gap-2 rounded-xl bg-stone-50 p-3 motion-safe:animate-[fadeIn_.4s_ease-out]">
                <Avatar preset={pair.giver.avatarPreset} size="sm" />
                <span className="font-medium">{pair.giver.name}</span>
                <span aria-label="дарил(а)" className="text-stone-500">→</span>
                <Avatar preset={pair.recipient.avatarPreset} size="sm" />
                <span className="font-medium">{pair.recipient.name}</span>
              </li>
            ))}
          </ul>
        ))}
    </Card>
  );
}
