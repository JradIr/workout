"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { isOnboarded } from "@/lib/prefs";
import { useTracker } from "@/lib/tracker-context";

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, userId, workouts } = useTracker();
  const needsOnboarding =
    Boolean(userId) && !isOnboarded(userId) && workouts.length === 0;

  useEffect(() => {
    if (loading || !userId) return;
    if (needsOnboarding && pathname !== "/onboarding") {
      router.replace("/onboarding");
    }
    if (isOnboarded(userId) && pathname === "/onboarding") {
      router.replace("/dashboard");
    }
  }, [loading, needsOnboarding, pathname, router, userId]);

  if (!loading && needsOnboarding && pathname !== "/onboarding") {
    return <ScreenSkeleton />;
  }

  return children;
}
