"use client";

import { useState } from "react";
import Link from "next/link";
import {
  completedOnDay,
  dayKey,
  loggedOnDay,
  planForWeekday,
} from "@/lib/schedule";
import { lastSetLabel } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";

export function TodaySession() {
  const { routineDays, workouts, completions, markDayDone, unmarkDay, profile } =
    useTracker();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = new Date();
  const todayKey = dayKey(today);
  const weekday = today.getDay();
  const plan = planForWeekday(routineDays, weekday);
  const logged = loggedOnDay(workouts, todayKey);
  const marked = completedOnDay(completions, todayKey);
  const done = logged || Boolean(marked);
  const unit = profile?.unit ?? "kg";
  const startHref = `/log?weekday=${weekday}&date=${todayKey}`;
  const lastHref = workouts[0] ? `/log?duplicate=1&date=${todayKey}` : "/log";

  async function onMarkDone() {
    setError(null);
    setBusy(true);
    try {
      await markDayDone(todayKey, plan.title);
    } catch (markError) {
      setError(markError instanceof Error ? markError.message : "Could not mark done.");
    } finally {
      setBusy(false);
    }
  }

  async function onUndo() {
    setError(null);
    setBusy(true);
    try {
      await unmarkDay(todayKey);
    } catch (markError) {
      setError(markError instanceof Error ? markError.message : "Could not undo.");
    } finally {
      setBusy(false);
    }
  }

  if (plan.kind === "rest") {
    return (
      <section className="mb-5 rounded-3xl border border-line bg-ink-800 p-4">
        <p className="text-xs uppercase tracking-wide text-mute">Today</p>
        <h2 className="mt-1 text-2xl font-semibold">Rest</h2>
        <p className="mt-2 text-sm text-mute">
          Nothing planned. Recover, or start a session if you trained anyway.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link href="/log" className="btn-primary text-center">
            Start workout
          </Link>
          {workouts[0] ? (
            <Link
              href={lastHref}
              className="rounded-2xl border border-line px-4 py-3 text-center text-sm font-medium"
            >
              Repeat last session
            </Link>
          ) : null}
        </div>
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      </section>
    );
  }

  return (
    <section className="mb-5 rounded-3xl border border-line bg-ink-800 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-mute">Today</p>
          <h2 className="mt-1 text-2xl font-semibold">{plan.title}</h2>
        </div>
        {done ? (
          <span className="rounded-full bg-lime/15 px-3 py-1 text-xs font-medium text-lime">
            Done
          </span>
        ) : null}
      </div>

      {plan.exercises.length === 0 ? (
        <p className="mt-3 text-sm text-mute">
          No lifts on this day yet. Open the week to add them.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[18rem] text-left text-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-wide text-mute">
                <th className="pb-2 font-medium">Exercise</th>
                <th className="pb-2 font-medium">Sets</th>
                <th className="pb-2 font-medium">Last</th>
              </tr>
            </thead>
            <tbody>
              {plan.exercises.map((exercise) => {
                const last = lastSetLabel(workouts, exercise.name);
                return (
                <tr key={exercise.id || exercise.name} className="border-t border-line">
                  <td className="py-2.5 pr-3 font-medium">{exercise.name}</td>
                  <td className="py-2.5 font-mono text-mute">{exercise.set_count}</td>
                  <td className="py-2.5 font-mono text-lime">
                    {last}
                    {last !== "—" ? <span className="ml-1 text-mute">{unit}</span> : null}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2">
        {done && marked && !logged ? (
          <button
            type="button"
            onClick={() => void onUndo()}
            disabled={busy}
            className="rounded-2xl border border-line px-4 py-3 text-sm font-medium"
          >
            Undo mark done
          </button>
        ) : null}
        <Link href={startHref} className="btn-primary text-center">
          {logged ? "Log another session" : "Start workout"}
        </Link>
        {!done ? (
          <button
            type="button"
            onClick={() => void onMarkDone()}
            disabled={busy}
            className="text-sm font-medium text-mute"
          >
            {busy ? "Saving..." : "Mark done (no numbers)"}
          </button>
        ) : null}
        <Link
          href={`/schedule/${weekday}?date=${todayKey}`}
          className="text-center text-sm text-mute"
        >
          Change today’s lifts
        </Link>
      </div>
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
    </section>
  );
}
