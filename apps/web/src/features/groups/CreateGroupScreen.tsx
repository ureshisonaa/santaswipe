"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageTitle } from "@/components/Card";
import { features } from "@/lib/features";
import { browserTimeZone } from "@/lib/timezone";
import { useCreateGroup } from "./api";
import { GroupForm } from "./GroupForm";
import { defaultGroupValues } from "./schema";

/** @param open — пришли из пустой ленты «Компании»: сразу предлагаем открытую группу. */
export function CreateGroupScreen({ open = false }: { open?: boolean }) {
  const router = useRouter();
  const create = useCreateGroup();
  const [defaults] = useState(() =>
    defaultGroupValues(browserTimeZone(), Date.now(), open && features.groupDiscovery),
  );

  return (
    <>
      <PageTitle
        back={
          <Link href="/groups" className="text-sm text-pine-800 underline">
            ← Мои группы
          </Link>
        }
      >
        Новая группа
      </PageTitle>
      <GroupForm
        defaultValues={defaults}
        submitLabel="Создать группу"
        allowCorporate
        pending={create.isPending}
        error={create.error}
        onSubmit={(input) =>
          create.mutate(input, { onSuccess: (group) => router.replace(`/groups/${group.id}`) })
        }
      />
    </>
  );
}
