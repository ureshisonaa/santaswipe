import type { Metadata } from "next";
import { ExclusionsScreen } from "@/features/exclusions/ExclusionsScreen";

export const metadata: Metadata = { title: "Кто кому не дарит" };

export default async function ExclusionsPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  return <ExclusionsScreen groupId={groupId} />;
}
