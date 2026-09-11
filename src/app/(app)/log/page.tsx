"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { WorkoutEditor } from "@/components/workout-editor";
import { useTracker } from "@/lib/tracker-context";

function LogInner() {
  const { loading } = useTracker();
  const params = useSearchParams();
  const plan = params.get("plan");
  const weekdayValue = params.get("weekday");
  const weekday = weekdayValue != null ? Number(weekdayValue) : null;
  const date = params.get("date");
  const workoutId = params.get("workoutId");
  const duplicate = params.get("duplicate") === "1";

  if (loading) return <ScreenSkeleton />;

  return (
    <div>
      <PageHeader
        eyebrow="Session"
        title={
          workoutId
            ? "Edit workout"
            : params.get("duplicate")
              ? "Repeat last session"
              : "Start workout"
        }
      />
      <WorkoutEditor
        plan={plan}
        weekday={Number.isInteger(weekday) ? weekday : null}
        date={date}
        workoutId={workoutId}
        duplicate={duplicate}
      />
    </div>
  );
}

export default function LogPage() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <LogInner />
    </Suspense>
  );
}
