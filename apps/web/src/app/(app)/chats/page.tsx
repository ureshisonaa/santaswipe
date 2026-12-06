import type { Metadata } from "next";
import { ChatsScreen } from "@/features/gift-chat/ChatsScreen";

export const metadata: Metadata = { title: "Сообщения" };

export default function ChatsPage() {
  return <ChatsScreen />;
}
