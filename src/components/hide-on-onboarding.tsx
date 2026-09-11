"use client";

import { usePathname } from "next/navigation";

export function HideOnOnboarding({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/onboarding") return null;
  return children;
}
