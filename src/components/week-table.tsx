"use client";

import { useState } from "react";
import Link from "next/link";
import { format, isSameDay } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import {
  dayIsDone,
  planForWeekday,
  weekDates,
  WEEKDAY_LABELS,
} from "@/lib/schedule";
import { useTracker } from "@/lib/tracker-context";

export function WeekTable({
  editable = false,
}: {
  editable?: boolean;
}) {
  const { routineDays, workouts, completions } = useTracker();
  const [weekOffset, setWeekOffset] = useState(0);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const today = new Date();
  const days = weekDates(today, weekOffset);
  const showingCurrent = weekOffset === 0;

  return (
    <section className="rounded-3xl border border-line bg-ink-800">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-mute">
            {showingCurrent ? "This week" : format(days[0].date, "d MMM")}
          </p>
          <h2 className="text-lg font-semibold">Week</h2>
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
          {!editable ? (
            <Link href="/schedule" className="ml-1 text-sm font-medium text-lime">
              Edit
            </Link>
          ) : null}
        </div>
      </div>

      <div className="hidden grid-cols-[5.5rem_4.5rem_1fr_4rem] gap-2 border-t border-line px-4 py-2 text-[11px] uppercase tracking-wide text-mute md:grid">
        <span>Day</span>
        <span>Plan</span>
        <span>Lifts</span>
        <span>Status</span>
      </div>

      <div className="divide-y divide-line">
        {days.map(({ weekday, date, key }) => {
          const plan = planForWeekday(routineDays, weekday);
          const rest = plan.kind === "rest";
          const done = dayIsDone(workouts, completions, key);
          const isToday = isSameDay(date, today);
          const lifts = plan.exercises.map((exercise) => exercise.name);
          const preview =
            lifts.length === 0
              ? "—"
              : lifts.slice(0, 3).join(", ") + (lifts.length > 3 ? "…" : "");
          const status = rest ? "Rest" : done ? "Done" : "—";
          const href = `/schedule/${weekday}?date=${key}`;
          const expanded = openKey === key;

          return (
            <div key={key} className={isToday ? "bg-lime/5" : ""}>
              <div className="flex items-stretch">
                <button
                  type="button"
                  onClick={() => setOpenKey(expanded ? null : key)}
                  className="min-w-0 flex-1 px-4 py-3 text-left"
                >
                  <div className="grid grid-cols-[5.5rem_1fr_4rem] items-baseline gap-2 md:grid-cols-[5.5rem_4.5rem_1fr_4rem]">
                    <span className="text-sm font-semibold">
                      {WEEKDAY_LABELS[weekday].short} {format(date, "d")}
                    </span>
                    <span
                      className={`text-sm md:block ${
                        rest ? "text-mute" : "font-medium"
                      }`}
                    >
                      {plan.title}
                    </span>
                    <span className="hidden truncate text-sm text-mute md:block">
                      {preview}
                    </span>
                    <span
                      className={`text-right text-sm ${
                        status === "Done" ? "text-lime" : "text-mute"
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                  <p className="mt-1 truncate pl-[5.5rem] text-xs text-mute md:hidden">
                    {preview}
                  </p>
                </button>
                <Link
                  href={href}
                  className="flex items-center px-3 text-sm text-lime"
                >
                  {editable ? "Edit" : "Open"}
                </Link>
              </div>
              {expanded && !rest && lifts.length > 0 ? (
                <ul className="space-y-1 px-4 pb-3 pl-[calc(1rem+5.5rem)] text-sm text-mute">
                  {lifts.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
