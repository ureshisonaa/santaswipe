import type { Metadata } from "next";
import { AssignmentScreen } from "@/features/assignment/AssignmentScreen";

export const metadata: Metadata = { title: "Кому я дарю" };

export default async function AssignmentPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  return <AssignmentScreen groupId={groupId} />;
}
