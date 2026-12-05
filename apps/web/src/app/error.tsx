"use client";

import { Button } from "@/components/Button";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-5">
      <h1 className="text-2xl font-bold">Что-то сломалось</h1>
      <p className="text-stone-700">Попробуйте ещё раз. Если не поможет, обновите страницу через пару минут.</p>
      <Button onClick={reset}>Попробовать снова</Button>
    </main>
  );
}
