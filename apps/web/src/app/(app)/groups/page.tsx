import type { Metadata } from "next";
import { GroupsScreen } from "@/features/groups/GroupsScreen";

export const metadata: Metadata = { title: "Мои группы" };

export default function GroupsPage() {
  return <GroupsScreen />;
}
