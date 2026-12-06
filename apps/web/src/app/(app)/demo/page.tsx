import type { Metadata } from "next";
import { DemoDiscoveryScreen } from "@/features/demo/DemoDiscoveryScreen";

export const metadata: Metadata = { title: "Знакомства · деморежим" };
export default function DemoPage() { return <DemoDiscoveryScreen />; }
