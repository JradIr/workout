"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { WeekBoard } from "@/components/week-board";
import {
  completedOnDay,
  loggedOnDay,
  planForWeekday,
  trainingStreak,
  weekDates,
} from "@/lib/schedule";
import { personalRecords, thisWeekWorkouts, workoutVolume } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";

export default function DashboardPage() {
  const { loading, profile, workouts, routineDays, completions, error } =
    useTracker();

  if (loading) return <ScreenSkeleton />;

  const name = profile?.display_name || "lifter";
  const week = thisWeekWorkouts(workouts);
  const weekVolume = week.reduce((sum, workout) => sum + workoutVolume(workout), 0);
  const sessions = weekDates().filter(({ key, weekday }) => {
    const plan = planForWeekday(routineDays, weekday);
    return (
      loggedOnDay(workouts, key) ||
      (plan.kind !== "rest" && Boolean(completedOnDay(completions, key)))
    );
  }).length;
  const records = personalRecords(workouts).slice(0, 4);
  const last = workouts[0];
  const unit = profile?.unit ?? "kg";
  const streak = trainingStreak(routineDays, workouts, completions);

  return (
    <div>
      <PageHeader
        eyebrow={format(new Date(), "EEEE d MMM")}
        title={`Hey, ${name}`}
        action={
          <Link href="/log" className="btn-primary px-4 py-2 text-sm">
            Log
          </Link>
        }
      />

      {error ? (
        <p className="mb-4 rounded-2xl bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <WeekBoard />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="rounded-3xl bg-ink-800 p-4">
          <p className="text-xs uppercase tracking-wide text-mute">Week</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-lime">
            {sessions}
          </p>
          <p className="text-sm text-mute">sessions</p>
        </div>
        <div className="rounded-3xl bg-ink-800 p-4">
          <p className="text-xs uppercase tracking-wide text-mute">Streak</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-lime">
            {streak}
          </p>
          <p className="text-sm text-mute">days</p>
        </div>
        <div className="rounded-3xl bg-ink-800 p-4">
          <p className="text-xs uppercase tracking-wide text-mute">Volume</p>
          <p className="mt-2 font-mono text-2xl font-semibold sm:text-3xl">
            {Math.round(weekVolume).toLocaleString()}
          </p>
          <p className="text-sm text-mute">{unit}</p>
        </div>
      </div>

      {last ? (
        <Link
          href={`/history/${last.id}`}
          className="mb-5 block rounded-3xl border border-line bg-ink-800 p-4"
        >
          <p className="text-xs uppercase tracking-wide text-mute">Last session</p>
          <p className="mt-1 text-xl font-semibold">{last.title}</p>
          <p className="text-sm text-mute">
            {format(parseISO(last.performed_at), "EEE d MMM")} · {last.exercises.length}{" "}
            exercises
          </p>
        </Link>
      ) : (
        <EmptyState
          title="No sets logged yet"
          body="Your week is already planned. Mark today done, or log sets if you want the numbers."
          action={
            <Link href="/schedule" className="btn-primary">
              View schedule
            </Link>
          }
        />
      )}

      <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-mute">
        Recent PRs
      </h2>
      {records.length === 0 ? (
        <p className="text-sm text-mute">PRs show up after you log weighted sets.</p>
      ) : (
        <div className="space-y-2">
          {records.map((record) => (
            <div
              key={record.name}
              className="flex items-center justify-between rounded-2xl bg-ink-800 px-4 py-3"
            >
              <div>
                <p className="font-medium">{record.name}</p>
                <p className="text-xs text-mute">
                  {format(parseISO(record.date), "d MMM")}
                </p>
              </div>
              <p className="font-mono text-lg text-lime">
                {record.weight} {unit}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
