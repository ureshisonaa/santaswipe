"use client";

import { useSearchParams } from "next/navigation";
import { useMe } from "@/features/auth/api";
import { safeNextPath } from "@/lib/navigation";
import { OnboardingDialog } from "./OnboardingDialog";

export function WelcomeScreen() {
  const next = safeNextPath(useSearchParams().get("next"), "/demo");
  const me = useMe();
  if (!me.data) return null;
  return <OnboardingDialog me={me.data} returnTo={next} />;
}
