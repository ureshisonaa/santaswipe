import type { Metadata } from "next";
import { ChatThreadScreen } from "@/features/gift-chat/ChatThreadScreen";

export const metadata: Metadata = { title: "Чат" };

export default async function ChatPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  return <ChatThreadScreen handle={handle} />;
}
