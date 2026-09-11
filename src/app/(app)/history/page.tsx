"use client";

import Link from "next/link";
import { format, parseISO, startOfWeek } from "date-fns";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import {
  dayIsDone,
  dayKey,
  planForWeekday,
  WEEKDAY_LABELS,
  WEEKDAY_ORDER,
} from "@/lib/schedule";
import { workoutVolume } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";

export default function HistoryPage() {
  const { loading, workouts, profile, routineDays, completions } = useTracker();
  if (loading) return <ScreenSkeleton />;

  const unit = profile?.unit ?? "kg";
  const groups = new Map<string, typeof workouts>();
  for (const workout of workouts) {
    const start = startOfWeek(parseISO(workout.performed_at), { weekStartsOn: 1 });
    const key = format(start, "yyyy-MM-dd");
    const list = groups.get(key) ?? [];
    list.push(workout);
    groups.set(key, list);
  }

  return (
    <div>
      <PageHeader eyebrow="Archive" title="History" />
      {workouts.length === 0 ? (
        <EmptyState
          title="Nothing logged yet"
          body="Sessions land here after you save today’s table."
          action={
            <Link href="/dashboard" className="btn-primary">
              Go to today
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          {[...groups.entries()].map(([weekStart, items]) => {
            const start = parseISO(weekStart);
            return (
              <section key={weekStart}>
                <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-mute">
                  Week of {format(start, "d MMM")}
                </h2>
                <div className="mb-3 grid grid-cols-7 gap-1">
                  {WEEKDAY_ORDER.map((weekday, index) => {
                    const date = new Date(start);
                    date.setDate(start.getDate() + index);
                    const key = dayKey(date);
                    const plan = planForWeekday(routineDays, weekday);
                    const done = dayIsDone(workouts, completions, key);
                    return (
                      <div
                        key={weekday}
                        className={`rounded-lg px-1 py-2 text-center text-[10px] ${
                          done ? "bg-lime/20 text-lime" : "bg-ink-800 text-mute"
                        }`}
                      >
                        {WEEKDAY_LABELS[weekday].short}
                        <span className="mt-1 block truncate">
                          {plan.kind === "rest" ? "Rest" : plan.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="space-y-3">
                  {items.map((workout) => (
                    <Link
                      key={workout.id}
                      href={`/history/${workout.id}`}
                      className="block rounded-3xl border border-line bg-ink-800 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-mute">
                            {format(parseISO(workout.performed_at), "EEE d MMM")}
                          </p>
                          <h3 className="mt-1 text-lg font-semibold">{workout.title}</h3>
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
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
