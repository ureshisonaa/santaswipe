import Link from "next/link";
import { HomeRedirect } from "@/features/auth/HomeRedirect";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-8 px-5 py-12">
      <HomeRedirect />
      <div className="flex flex-col gap-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-berry-700">SantaSwipe</p>
        <h1 className="text-4xl font-bold leading-tight text-stone-900 sm:text-5xl">
          Тайный Санта без бумажек и путаницы
        </h1>
        <p className="max-w-xl text-lg text-stone-700">
          Соберите группу, проведите жеребьёвку и узнайте, что хочет получатель. Кто кому дарит,
          знает только сам даритель — даже организатор не видит пар.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-berry-700 px-5 font-semibold text-white hover:bg-berry-800"
        >
          Создать аккаунт
        </Link>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-pine-700 bg-white px-5 font-semibold text-pine-800 hover:bg-pine-50"
        >
          Войти
        </Link>
      </div>

      <ol className="grid gap-3 text-stone-700 sm:grid-cols-3">
        <li className="rounded-2xl bg-white p-4 shadow-sm">
          <span className="font-semibold text-stone-900">1. Группа.</span> Задайте бюджет и даты,
          отправьте друзьям ссылку.
        </li>
        <li className="rounded-2xl bg-white p-4 shadow-sm">
          <span className="font-semibold text-stone-900">2. Жеребьёвка.</span> Каждый получает
          одного человека и его вишлист.
        </li>
        <li className="rounded-2xl bg-white p-4 shadow-sm">
          <span className="font-semibold text-stone-900">3. Подарок.</span> Уточните детали в
          анонимном чате и отметьте, что подарок куплен.
        </li>
      </ol>
    </main>
  );
}
