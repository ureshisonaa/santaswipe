import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/States";
import { LoginForm } from "@/features/auth/LoginForm";

export const metadata: Metadata = { title: "Вход" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Вход</h1>
      <Suspense fallback={<Loading />}>
        <LoginForm />
      </Suspense>
    </>
  );
}
