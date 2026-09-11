"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { workoutVolume } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";

export default function WorkoutDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { loading, workouts, profile, deleteWorkout } = useTracker();

  if (loading) return <ScreenSkeleton />;

  const workout = workouts.find((item) => item.id === params.id);
  const unit = profile?.unit ?? "kg";

  if (!workout) {
    return (
      <EmptyState
        title="Workout not found"
        body="It may have been deleted, or you opened a stale link."
        action={
          <Link href="/history" className="btn-primary">
            Back to history
          </Link>
        }
      />
    );
  }

  async function onDelete() {
    if (!confirm("Delete this workout?")) return;
    await deleteWorkout(params.id);
    router.push("/history");
  }

  const showRpe = workout.exercises.some((exercise) =>
    exercise.sets.some((set) => set.rpe != null),
  );

  return (
    <div>
      <PageHeader
        eyebrow={format(parseISO(workout.performed_at), "EEEE d MMM")}
        title={workout.title}
        action={
          <div className="flex items-center gap-1">
            <Link
              href={`/log?workoutId=${workout.id}`}
              className="rounded-2xl px-3 py-2 text-sm font-medium text-lime"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => void onDelete()}
              className="rounded-2xl px-3 py-2 text-sm font-medium text-danger"
            >
              Delete
            </button>
          </div>
        }
      />

      <p className="mb-5 font-mono text-sm text-lime">
        {Math.round(workoutVolume(workout)).toLocaleString()} {unit} lifted
      </p>

      <div className="space-y-4">
        {workout.exercises.map((exercise) => (
          <section key={exercise.id} className="rounded-3xl border border-line bg-ink-800 p-4">
            <h2 className="mb-3 font-semibold">{exercise.name}</h2>
            <div
              className={`mb-2 grid gap-2 text-[11px] uppercase tracking-wide text-mute ${
                showRpe ? "grid-cols-4" : "grid-cols-3"
              }`}
            >
              <span>Set</span>
              <span>{unit}</span>
              <span>Reps</span>
              {showRpe ? <span>RPE</span> : null}
            </div>
            {exercise.sets.map((set) => (
              <div
                key={set.id}
                className={`grid gap-2 border-t border-line py-2 font-mono text-sm ${
                  showRpe ? "grid-cols-4" : "grid-cols-3"
                } ${set.completed ? "" : "text-mute line-through"}`}
              >
                <span className="text-mute">{set.set_number}</span>
                <span>{set.weight ?? "—"}</span>
                <span>{set.reps ?? "—"}</span>
                {showRpe ? <span>{set.rpe ?? "—"}</span> : null}
              </div>
            ))}
          </section>
        ))}
      </div>

      {workout.notes ? (
        <p className="mt-5 rounded-3xl bg-ink-800 p-4 text-sm leading-6 text-mute">
          {workout.notes}
        </p>
      ) : null}
    </div>
  );
}
