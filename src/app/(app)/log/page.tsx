"use client";

import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { WorkoutEditor } from "@/components/workout-editor";
import { useTracker } from "@/lib/tracker-context";

export default function LogPage() {
  const { loading } = useTracker();
  if (loading) return <ScreenSkeleton />;

  return (
    <div>
      <PageHeader eyebrow="Session" title="Log workout" />
      <WorkoutEditor />
    </div>
  );
}
