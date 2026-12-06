"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ErrorState, InlineError, Loading } from "@/components/States";
import type { GroupDetails, JoinRequest } from "@/lib/api/contract";
import { useDecideJoinRequest, useJoinRequests } from "./api";

/** Заявки из ленты «Компании». Видит только организатор открытой группы до жеребьёвки. */
export function JoinRequestsPanel({ group }: { group: GroupDetails }) {
  const requests = useJoinRequests(group.id, true);
  const decide = useDecideJoinRequest(group.id);
  const [rejecting, setRejecting] = useState<JoinRequest | null>(null);

  const capacity = group.capacity ?? null;
  const full = capacity !== null && group.memberCount >= capacity;
  const items = requests.data?.items ?? [];

  return (
    <Card title={items.length ? `Заявки · ${items.length}` : "Заявки"}>
      {capacity !== null && (
        <p className="mb-3 text-sm text-stone-600">
          Занято мест: {group.memberCount} из {capacity}
          {full && " — чтобы принять ещё кого-то, увеличьте лимит в правилах группы."}
        </p>
      )}

      {requests.isPending ? (
        <Loading />
      ) : requests.isError ? (
        <ErrorState error={requests.error} onRetry={() => requests.refetch()} />
      ) : items.length === 0 ? (
        <p className="text-stone-600">Новых заявок нет. Группа видна в ленте «Компании».</p>
      ) : (
        <ul className="flex flex-col divide-y divide-stone-100">
          {items.map((request) => {
            const busy = decide.isPending && decide.variables?.requestId === request.id;
            return (
              <li key={request.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-3">
                  <Avatar preset={request.applicant.avatarPreset} size="sm" />
                  <div>
                    <p className="font-medium text-stone-900">{request.applicant.name}</p>
                    {request.applicant.interests.length > 0 && (
                      <p className="text-sm text-stone-600">
                        {request.applicant.interests.map((i) => i.name).join(", ")}
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <Button variant="ghost" disabled={decide.isPending} onClick={() => setRejecting(request)}>
                    Отклонить
                  </Button>
                  <Button
                    variant="secondary"
                    loading={busy && decide.variables?.decision === "ACCEPT"}
                    disabled={full || decide.isPending}
                    onClick={() => decide.mutate({ requestId: request.id, decision: "ACCEPT" })}
                  >
                    Принять
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-2">
        <InlineError error={rejecting ? null : decide.error} />
      </div>

      <ConfirmDialog
        open={rejecting !== null}
        title="Отклонить заявку?"
        confirmLabel="Отклонить"
        danger
        loading={decide.isPending}
        onClose={() => setRejecting(null)}
        onConfirm={() =>
          rejecting &&
          decide.mutate(
            { requestId: rejecting.id, decision: "REJECT" },
            { onSuccess: () => setRejecting(null) },
          )
        }
      >
        <div className="flex flex-col gap-2">
          <p>
            {rejecting?.applicant.name} не сможет снова подать заявку в эту группу. Вступить получится только по
            вашему приглашению.
          </p>
          <InlineError error={decide.error} />
        </div>
      </ConfirmDialog>
    </Card>
  );
}
