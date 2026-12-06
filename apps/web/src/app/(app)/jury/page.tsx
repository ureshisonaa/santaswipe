import type { Metadata } from "next";
import { JuryScreen } from "@/features/jury/JuryScreen";

export const metadata: Metadata = { title: "Демо для жюри" };

export default function JuryPage() {
  return <JuryScreen />;
}
