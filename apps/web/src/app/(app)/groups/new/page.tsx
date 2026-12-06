import type { Metadata } from "next";
import { CreateGroupScreen } from "@/features/groups/CreateGroupScreen";

export const metadata: Metadata = { title: "Новая группа" };

export default async function NewGroupPage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  return <CreateGroupScreen open={open === "1"} />;
}
