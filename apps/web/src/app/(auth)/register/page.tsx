import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/States";
import { RegisterForm } from "@/features/auth/RegisterForm";

export const metadata: Metadata = { title: "Регистрация" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Регистрация</h1>
      <Suspense fallback={<Loading />}>
        <RegisterForm />
      </Suspense>
    </>
  );
}
