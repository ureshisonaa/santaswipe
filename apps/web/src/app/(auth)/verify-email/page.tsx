import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/States";
import { VerifyEmail } from "@/features/auth/VerifyEmail";

export const metadata: Metadata = { title: "Подтверждение почты" };

export default function VerifyEmailPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Подтверждение почты</h1>
      <Suspense fallback={<Loading />}>
        <VerifyEmail />
      </Suspense>
    </>
  );
}
