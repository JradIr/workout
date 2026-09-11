"use client";

import { useState } from "react";
import Link from "next/link";
import { format, isSameDay } from "date-fns";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/components/icons";
import {
  completedOnDay,
  dayIsDone,
  dayKey,
  loggedOnDay,
  planForWeekday,
  weekDates,
  WEEKDAY_LABELS,
} from "@/lib/schedule";
import { useTracker } from "@/lib/tracker-context";

export function WeekBoard() {
  const { routineDays, workouts, completions, markDayDone, unmarkDay } =
    useTracker();
  const [weekOffset, setWeekOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const today = new Date();
  const todayKey = dayKey(today);
  const days = weekDates(today, weekOffset);
  const showingCurrent = weekOffset === 0;
  const todayPlan = planForWeekday(routineDays, today.getDay());
  const loggedToday = loggedOnDay(workouts, todayKey);
  const markedToday = completedOnDay(completions, todayKey);
  const doneToday = loggedToday || Boolean(markedToday);
  const logHref =
    todayPlan.kind === "workout"
      ? `/log?weekday=${today.getDay()}&date=${todayKey}`
      : "/log";

  async function onMarkDone() {
    setActionError(null);
    setBusy(true);
    try {
      await markDayDone(todayKey, todayPlan.title);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not mark done.");
    } finally {
      setBusy(false);
    }
  }

  async function onUndo() {
    setActionError(null);
    setBusy(true);
    try {
      await unmarkDay(todayKey);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not undo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mb-5 rounded-3xl border border-line bg-ink-800 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-mute">
            {showingCurrent ? "This week" : format(days[0].date, "d MMM")}
          </p>
          <h2 className="text-lg font-semibold">Schedule</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous week"
            onClick={() => setWeekOffset((value) => value - 1)}
            className="rounded-full p-2 text-mute hover:text-white"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next week"
            onClick={() => setWeekOffset((value) => value + 1)}
            className="rounded-full p-2 text-mute hover:text-white"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
          <Link href="/schedule" className="ml-1 text-sm font-medium text-lime">
            Edit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map(({ weekday, date, key }) => {
          const plan = planForWeekday(routineDays, weekday);
          const isToday = isSameDay(date, today);
          const done = dayIsDone(workouts, completions, key);
          const rest = plan.kind === "rest";

          return (
            <Link
              key={key}
              href={`/schedule/${weekday}?date=${key}`}
              className={`rounded-2xl px-1 py-2 text-center ${
                isToday ? "ring-1 ring-lime" : ""
              } ${rest ? "bg-ink-900/80" : "bg-ink-700"}`}
            >
              <p className="text-[10px] uppercase tracking-wide text-mute">
                {WEEKDAY_LABELS[weekday].short}
              </p>
              <p
                className={`mt-1 truncate text-[11px] font-semibold ${
                  rest ? "text-mute" : "text-white"
                }`}
              >
                {plan.title}
              </p>
              <p className="mt-1 text-[10px] text-mute">
                {rest ? "Rest" : done ? "Done" : format(date, "d")}
              </p>
            </Link>
          );
        })}
      </div>

      {showingCurrent ? (
        <div className="mt-4 rounded-2xl bg-ink-900 p-4">
          {todayPlan.kind === "rest" ? (
            <>
              <p className="text-xs uppercase tracking-wide text-mute">Today</p>
              <p className="mt-1 text-xl font-semibold">Rest day</p>
              <p className="mt-1 text-sm text-mute">
                Nothing planned. Recover, or log a session if you trained anyway.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/schedule/${today.getDay()}?date=${todayKey}`}
                  className="rounded-2xl border border-line px-4 py-2 text-sm font-medium"
                >
                  Edit day
                </Link>
                <Link href="/log" className="text-sm font-medium text-lime">
                  Log anyway
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs uppercase tracking-wide text-mute">Today</p>
              <p className="mt-1 text-xl font-semibold">{todayPlan.title}</p>
              <p className="mt-1 text-sm text-mute">
                {doneToday
                  ? loggedToday
                    ? "Logged with sets."
                    : "Marked done without logging sets."
                  : `${todayPlan.exercises.length} lifts planned. Open the day to edit them.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {doneToday ? (
                  markedToday && !loggedToday ? (
                    <button
                      type="button"
                      onClick={() => void onUndo()}
                      disabled={busy}
                      className="rounded-2xl border border-line px-4 py-2 text-sm font-medium text-mute"
                    >
                      {busy ? "Saving..." : "Undo"}
                    </button>
                  ) : (
                    <span className="rounded-2xl bg-lime/15 px-4 py-2 text-sm font-medium text-lime">
                      Done
                    </span>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => void onMarkDone()}
                    disabled={busy}
                    className="btn-primary px-4 py-2 text-sm"
                  >
                    {busy ? "Saving..." : "I did it"}
                  </button>
                )}
                <Link
                  href={`/schedule/${today.getDay()}?date=${todayKey}`}
                  className="rounded-2xl border border-line px-4 py-2 text-sm font-medium"
                >
                  Exercises
                </Link>
                <Link href={logHref} className="rounded-2xl border border-line px-4 py-2 text-sm font-medium">
                  {loggedToday ? "Log another" : "Log sets"}
                </Link>
              </div>
            </>
          )}
          {actionError ? <p className="mt-3 text-sm text-danger">{actionError}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
