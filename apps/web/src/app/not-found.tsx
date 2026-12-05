import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-5">
      <h1 className="text-2xl font-bold">Такой страницы нет</h1>
      <p className="text-stone-700">Возможно, ссылка устарела или в ней опечатка.</p>
      <Link href="/groups" className="font-semibold text-pine-800 underline">
        К моим группам
      </Link>
    </main>
  );
}
