import { Suspense } from "react";
import { Loading } from "@/components/States";
import { WelcomeScreen } from "@/features/profile/WelcomeScreen";

export default function WelcomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <WelcomeScreen />
    </Suspense>
  );
}
