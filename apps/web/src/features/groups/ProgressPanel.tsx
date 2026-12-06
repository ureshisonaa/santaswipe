"use client";

import { Card } from "@/components/Card";
import { ErrorState, Loading } from "@/components/States";
import { useProgress } from "./api";

function Bar({ label, value, total }: { label: string; value: number; total: number }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-sm">
        <span className="text-stone-700">{label}</span>
        <span className="font-medium">
          {value} из {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
        className="h-2.5 overflow-hidden rounded-full bg-stone-100"
      >
        <div className="h-full rounded-full bg-pine-600" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

/** Только общие числа: кто именно купил или получил, организатору не видно. */
export function ProgressPanel({ groupId }: { groupId: string }) {
  const progress = useProgress(groupId, true);

  return (
    <Card title="Как идут дела">
      {progress.isPending && <Loading />}
      {progress.isError && <ErrorState error={progress.error} onRetry={() => progress.refetch()} />}
      {progress.data && (
        <div className="flex flex-col gap-3">
          <Bar label="Подарок куплен" value={progress.data.boughtCount} total={progress.data.totalCount} />
          <Bar label="Подарок получен" value={progress.data.receivedCount} total={progress.data.totalCount} />
        </div>
      )}
    </Card>
  );
}
