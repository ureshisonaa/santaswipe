"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/Button";
import { InlineError } from "@/components/States";
import { useVerifyEmail } from "./api";

/**
 * Подтверждаем по кнопке, а не при открытии страницы: почтовые сканеры
 * открывают ссылки из писем сами и могли бы израсходовать одноразовый токен.
 */
export function VerifyEmail() {
  const token = useSearchParams().get("token");
  const verify = useVerifyEmail();

  if (!token) {
    return <p className="text-stone-700">В ссылке нет кода подтверждения. Откройте ссылку из письма ещё раз.</p>;
  }

  if (verify.isSuccess) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-stone-800">Почта подтверждена. Теперь письма о жеребьёвке и сообщениях будут приходить.</p>
        <Link href="/groups" className="font-semibold text-pine-800 underline">
          Перейти к группам
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-stone-700">Нажмите кнопку, чтобы подтвердить адрес.</p>
      <InlineError error={verify.error} />
      <Button onClick={() => verify.mutate(token)} loading={verify.isPending}>
        Подтвердить почту
      </Button>
    </div>
  );
}
