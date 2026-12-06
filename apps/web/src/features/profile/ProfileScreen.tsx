"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Field, Input } from "@/components/Field";
import { InlineError } from "@/components/States";
import {
  useDeleteAccount,
  useLogout,
  useMe,
  useRequestVerification,
  useUpdateProfile,
} from "@/features/auth/api";
import type { AvatarPresetId, Me, MeWithQuestionnaire } from "@/lib/api/contract";
import { isQuestionnaireComplete } from "@/features/questionnaire/schema";
import { features } from "@/lib/features";
import { AvatarPicker } from "./AvatarPicker";

const DELETE_WORD = "УДАЛИТЬ";

export function ProfileScreen() {
  const me = useMe();
  if (!me.data) return null;
  return <ProfileContent me={me.data} />;
}

function ProfileContent({ me }: { me: Me }) {
  return (
    <>
      <PageTitle>Профиль</PageTitle>
      <div className="flex flex-col gap-4">
        <ProfileForm me={me} />
        <Card title="Твоя анкета подарков">
          <p className="text-sm text-stone-700">Учёба, работа и увлечения — всё, что помогает узнать тебя лучше. Имя видно участникам групп, остальные ответы доступны только тебе.</p>
          <Link href="/welcome?next=/profile" className="mt-3 inline-flex min-h-11 items-center font-semibold text-berry-700 underline">{me.onboarding?.completed ? "Изменить ответы" : "Заполнить анкету"}</Link>
        </Card>
        {features.groupDiscovery && <QuestionnaireCard me={me} />}
        <EmailCard me={me} />
        <SessionCard />
        <DeleteAccountCard />
      </div>
    </>
  );
}

function ProfileForm({ me }: { me: Me }) {
  const update = useUpdateProfile();
  const [name, setName] = useState(me.profile.name);
  const [avatar, setAvatar] = useState<AvatarPresetId>(me.profile.avatarPreset);
  const [nameError, setNameError] = useState<string>();

  const trimmed = name.trim();
  const changed = trimmed !== me.profile.name || avatar !== me.profile.avatarPreset;

  function save() {
    if (trimmed.length < 2 || trimmed.length > 40) {
      setNameError("Имя — от 2 до 40 символов");
      return;
    }
    setNameError(undefined);
    update.mutate({ name: trimmed, avatarPreset: avatar });
  }

  return (
    <Card title="Как вас видят другие">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Avatar preset={avatar} size="lg" />
          <span className="text-lg font-semibold">{trimmed || me.profile.name}</span>
        </div>
        <Field label="Имя" error={nameError} required>
          {(a11y) => <Input {...a11y} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />}
        </Field>
        <AvatarPicker value={avatar} onChange={setAvatar} />
        <InlineError error={update.error} />
        {update.isSuccess && !changed && <p role="status" className="text-sm text-pine-700">Сохранено</p>}
        <Button onClick={save} loading={update.isPending} disabled={!changed}>
          Сохранить
        </Button>
      </div>
    </Card>
  );
}

function QuestionnaireCard({ me }: { me: MeWithQuestionnaire }) {
  const done = isQuestionnaireComplete(me.questionnaire);
  return (
    <Card title="Анкета">
      <p className="text-sm text-stone-700">
        {done
          ? "Анкета заполнена: по ней мы подбираем открытые группы в ленте «Компании»."
          : "Город, формат встреч и интересы нужны, чтобы подобрать вам открытые группы."}
      </p>
      <Link
        href="/profile/questionnaire"
        className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl border border-pine-700 bg-white px-4 text-sm font-semibold text-pine-800 hover:bg-pine-50"
      >
        {done ? "Изменить анкету" : "Заполнить анкету"}
      </Link>
    </Card>
  );
}

function EmailCard({ me }: { me: Me }) {
  const request = useRequestVerification();

  return (
    <Card title="Почта">
      <p className="break-all text-stone-800">{me.email}</p>
      {me.emailVerified ? (
        <p className="mt-2 text-sm text-pine-700">Подтверждена — письма о группах приходят сюда.</p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          <p className="text-sm text-stone-700">
            Почта не подтверждена. В группах участвовать можно и так, но письма о жеребьёвке и новых
            сообщениях не придут.
          </p>
          <InlineError error={request.error} />
          {request.isSuccess ? (
            <p role="status" className="text-sm text-pine-700">
              Письмо отправлено. Ссылка действует 24 часа.
            </p>
          ) : (
            <Button variant="secondary" onClick={() => request.mutate()} loading={request.isPending}>
              Отправить письмо для подтверждения
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

function SessionCard() {
  const router = useRouter();
  const logout = useLogout();
  return (
    <Card>
      <Button
        variant="secondary"
        className="w-full"
        loading={logout.isPending}
        onClick={() => logout.mutate(undefined, { onSettled: () => router.replace("/login") })}
      >
        Выйти
      </Button>
    </Card>
  );
}

function DeleteAccountCard() {
  const router = useRouter();
  const remove = useDeleteAccount();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");

  return (
    <Card title="Удаление аккаунта">
      <p className="text-sm text-stone-700">
        Мы сразу закроем доступ и удалим имя, почту и аватар. Если в группе уже прошла жеребьёвка,
        организатор узнает, что один участник выбыл, — но не узнает, кому вы дарили.
      </p>
      <Button variant="danger" className="mt-3" onClick={() => setOpen(true)}>
        Удалить аккаунт
      </Button>

      <ConfirmDialog
        open={open}
        title="Удалить аккаунт навсегда?"
        confirmLabel="Удалить"
        danger
        loading={remove.isPending}
        confirmDisabled={typed.trim().toUpperCase() !== DELETE_WORD}
        onClose={() => {
          setOpen(false);
          setTyped("");
          remove.reset();
        }}
        onConfirm={() => remove.mutate(undefined, { onSuccess: () => router.replace("/account-deleted") })}
      >
        <div className="flex flex-col gap-3">
          <p>Восстановить аккаунт будет нельзя.</p>
          <Field label={`Чтобы подтвердить, введите «${DELETE_WORD}»`}>
            {(a11y) => <Input {...a11y} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />}
          </Field>
          <InlineError error={remove.error} />
        </div>
      </ConfirmDialog>
    </Card>
  );
}
