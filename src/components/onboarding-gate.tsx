"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { isProfileComplete } from "@/lib/profile";
import { useTracker } from "@/lib/tracker-context";

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, userId, profile } = useTracker();
  const needsOnboarding =
    Boolean(userId) && profile != null && !isProfileComplete(profile);

  useEffect(() => {
    if (loading || !userId) return;
    if (needsOnboarding && pathname !== "/onboarding") {
      router.replace("/onboarding");
    }
    if (!needsOnboarding && pathname === "/onboarding" && isProfileComplete(profile)) {
      router.replace("/dashboard");
    }
  }, [loading, needsOnboarding, pathname, profile, router, userId]);

  if (!loading && needsOnboarding && pathname !== "/onboarding") {
    return <ScreenSkeleton />;
  }

  return children;
}
