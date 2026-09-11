"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { TodaySession } from "@/components/today-session";
import { WeekTable } from "@/components/week-table";
import {
  completedOnDay,
  loggedOnDay,
  planForWeekday,
  trainingStreak,
  weekDates,
} from "@/lib/schedule";
import { dismissCoach, isCoachDismissed } from "@/lib/prefs";
import { splitLabel } from "@/lib/split-label";
import { personalRecords, thisWeekWorkouts, workoutVolume } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";
import { useState } from "react";

export default function DashboardPage() {
  const { loading, profile, workouts, routineDays, completions, error, userId } =
    useTracker();
  const [coachHidden, setCoachHidden] = useState(false);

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
  const unit = profile?.unit ?? "kg";
  const streak = trainingStreak(routineDays, workouts, completions);
  const showCoach = !coachHidden && !isCoachDismissed(userId);
  const planName = splitLabel(routineDays);

  return (
    <div>
      <PageHeader
        eyebrow={format(new Date(), "EEEE d MMM")}
        title={`Hey, ${name}`}
      />

      {error ? (
        <p className="mb-4 rounded-2xl bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {showCoach ? (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-2xl border border-line bg-ink-800 px-4 py-3 text-sm">
          <p className="leading-6 text-mute">
            This is a {planName} week. Tap a day to change the lifts.
          </p>
          <button
            type="button"
            className="shrink-0 text-mute"
            onClick={() => {
              dismissCoach(userId);
              setCoachHidden(true);
            }}
          >
            Got it
          </button>
        </div>
      ) : null}

      <TodaySession />

      <WeekTable />

      <div className="mt-5 hidden grid-cols-3 gap-3 md:grid">
        <div className="rounded-3xl bg-ink-800 p-4">
          <p className="text-xs uppercase tracking-wide text-mute">This week</p>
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
          <p className="text-xs uppercase tracking-wide text-mute">Weekly {unit} lifted</p>
          <p className="mt-2 font-mono text-2xl font-semibold sm:text-3xl">
            {Math.round(weekVolume).toLocaleString()}
          </p>
          <p className="text-sm text-mute">{unit}</p>
        </div>
      </div>

      <div className="mt-5 md:hidden">
        <p className="text-sm text-mute">
          Streak {streak} · {sessions} sessions · {Math.round(weekVolume).toLocaleString()} {unit} this week
        </p>
      </div>

      <h2 className="mb-3 mt-6 text-sm font-medium uppercase tracking-wide text-mute">
        Recent PRs
      </h2>
      {records.length === 0 ? (
        <EmptyState
          title="No PRs yet"
          body="They show up after you save weighted sets from today’s table."
        />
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
