import type { Metadata } from "next";
import { JoinScreen } from "@/features/groups/JoinScreen";

export const metadata: Metadata = { title: "Приглашение в группу" };

export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <JoinScreen token={token} />
    </main>
  );
}
