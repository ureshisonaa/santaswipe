import Link from "next/link";

export default function AccountDeletedPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Аккаунт удалён</h1>
      <p className="text-stone-700">
        Мы закрыли доступ и удалили ваши личные данные. Если захотите вернуться, создайте новый
        аккаунт.
      </p>
      <Link href="/" className="font-semibold text-pine-800 underline">
        На главную
      </Link>
    </>
  );
}
