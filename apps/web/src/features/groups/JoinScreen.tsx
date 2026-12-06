"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/Button";
import { InlineError, Loading } from "@/components/States";
import { useMe } from "@/features/auth/api";
import { loginHref } from "@/lib/navigation";
import { useJoinByInvite } from "./api";

/**
 * Страница открыта и без входа. До входа показываем только общие правила:
 * ни названия группы, ни участников гость не видит. Ссылка возврата хранится
 * в параметре next и переживает регистрацию.
 */
export function JoinScreen({ token }: { token: string }) {
  const router = useRouter();
  const me = useMe({ allowAnonymous: true });
  const join = useJoinByInvite();
  const backHere = `/join/${encodeURIComponent(token)}`;

  return (
    <>
      <p className="text-lg font-bold text-berry-700">SantaSwipe</p>
      <h1 className="text-2xl font-bold">Вас пригласили в Тайного Санту</h1>

      <ul className="flex list-disc flex-col gap-2 pl-5 text-stone-700">
        <li>После жеребьёвки вы узнаете, кому дарите подарок, и увидите его вишлист.</li>
        <li>Кто дарит вам, останется тайной — даже для организатора.</li>
        <li>С получателем можно переписываться анонимно, чтобы уточнить детали.</li>
      </ul>

      {me.isPending ? (
        <Loading />
      ) : me.data ? (
        <div className="flex flex-col gap-3">
          <InlineError error={join.error} />
          <Button
            loading={join.isPending}
            onClick={() =>
              join.mutate({ token }, { onSuccess: ({ groupId }) => router.replace(`/groups/${groupId}`) })
            }
          >
            Вступить в группу
          </Button>
          <Link href="/groups" className="text-center text-sm text-stone-600 underline">
            Не сейчас
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <Link
            href={`/register?next=${encodeURIComponent(backHere)}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-berry-700 px-4 font-semibold text-white hover:bg-berry-800"
          >
            Создать аккаунт и вступить
          </Link>
          <Link
            href={loginHref(backHere)}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-pine-700 bg-white px-4 font-semibold text-pine-800"
          >
            У меня уже есть аккаунт
          </Link>
        </div>
      )}
    </>
  );
}
