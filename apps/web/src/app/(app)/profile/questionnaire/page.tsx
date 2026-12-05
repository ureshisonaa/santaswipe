import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestionnaireScreen } from "@/features/questionnaire/QuestionnaireScreen";
import { features } from "@/lib/features";

export const metadata: Metadata = { title: "Анкета" };

export default function QuestionnairePage() {
  if (!features.groupDiscovery) notFound();
  return <QuestionnaireScreen />;
}
