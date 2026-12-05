"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { PageTitle } from "@/components/Card";
import { InlineError } from "@/components/States";
import { useMe, useUpdateProfile } from "@/features/auth/api";
import type { AvatarPresetId } from "@/lib/api/contract";
import { safeNextPath } from "@/lib/navigation";
import { AvatarPicker } from "./AvatarPicker";

export function WelcomeScreen() {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));
  const me = useMe();
  const update = useUpdateProfile();
  const [avatar, setAvatar] = useState<AvatarPresetId>(me.data?.profile.avatarPreset ?? "star");

  return (
    <>
      <PageTitle>Здравствуйте, {me.data?.profile.name}!</PageTitle>
      <div className="flex flex-col gap-5">
        <p className="text-stone-700">Выберите аватар — его увидят участники ваших групп. Поменять можно в профиле.</p>
        <AvatarPicker value={avatar} onChange={setAvatar} />
        <InlineError error={update.error} />
        <Button
          loading={update.isPending}
          onClick={() => update.mutate({ avatarPreset: avatar }, { onSuccess: () => router.replace(next) })}
        >
          Продолжить
        </Button>
      </div>
    </>
  );
}
