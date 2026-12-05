"use client";

import Link from "next/link";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { InlineError } from "@/components/States";
import type { GroupDetails } from "@/lib/api/contract";
import { useSetReady } from "./api";

export function MyParticipation({ group }: { group: GroupDetails }) {
  const setReady = useSetReady(group.id);
  const { isReady, hasWishlistItems } = group.me;

  return (
    <Card title="Моё участие">
      <div className="flex flex-col gap-3">
        <p className="text-stone-700">
          {hasWishlistItems
            ? "Вишлист заполнен. Его увидит только ваш Санта — и только после жеребьёвки."
            : "Расскажите Санте, что вам подарить. Вишлист увидит только он и только после жеребьёвки."}
        </p>
        <Link
          href={`/groups/${group.id}/wishlist`}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-pine-700 bg-white px-4 font-semibold text-pine-800 hover:bg-pine-50"
        >
          {hasWishlistItems ? "Изменить вишлист" : "Заполнить вишлист"}
        </Link>

        <div className="flex flex-col gap-2 rounded-xl bg-stone-50 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-stone-700">
            {isReady ? "Вы отметили, что готовы к жеребьёвке." : "Отметьте, когда будете готовы. Организатор это увидит."}
          </p>
          <Button
            variant={isReady ? "ghost" : "primary"}
            loading={setReady.isPending}
            onClick={() => setReady.mutate(!isReady)}
          >
            {isReady ? "Отменить «Готов»" : "Я готов"}
          </Button>
        </div>
        <InlineError error={setReady.error} />
      </div>
    </Card>
  );
}
