import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiscoveryScreen } from "@/features/discovery/DiscoveryScreen";
import { features } from "@/lib/features";

export const metadata: Metadata = { title: "Компании" };

export default function DiscoverPage() {
  if (!features.groupDiscovery) notFound();
  return <DiscoveryScreen />;
}
