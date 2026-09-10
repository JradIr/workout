"use client";

import Link from "next/link";
import { useTracker } from "@/lib/tracker-context";

export function DemoBanner() {
  const { configured } = useTracker();
  if (configured) return null;

  return (
    <div className="border-b border-line bg-ink-800 px-4 py-2 text-center text-xs text-mute">
      Demo mode with sample lifts.{" "}
      <Link href="/profile" className="text-lime underline-offset-2 hover:underline">
        Connect Supabase for real accounts
      </Link>
      .
    </div>
  );
}
