"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { workoutVolume } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";

export default function HistoryPage() {
  const { loading, workouts, profile } = useTracker();
  if (loading) return <ScreenSkeleton />;

  const unit = profile?.unit ?? "kg";

  return (
    <div>
      <PageHeader eyebrow="Archive" title="History" />
      {workouts.length === 0 ? (
        <EmptyState
          title="Nothing logged yet"
          body="Your sessions will land here after you save them."
          action={
            <Link href="/log" className="btn-primary">
              Log a workout
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {workouts.map((workout) => (
            <Link
              key={workout.id}
              href={`/history/${workout.id}`}
              className="block rounded-3xl border border-line bg-ink-800 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-mute">
                    {format(parseISO(workout.performed_at), "EEE d MMM yyyy")}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">{workout.title}</h2>
                  <p className="text-sm text-mute">
                    {workout.exercises.map((exercise) => exercise.name).join(" · ")}
                  </p>
                </div>
                <p className="font-mono text-sm text-lime">
                  {Math.round(workoutVolume(workout)).toLocaleString()} {unit}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
