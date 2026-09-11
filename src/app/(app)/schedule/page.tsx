"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { WeekTable } from "@/components/week-table";
import { ChevronDownIcon, ChevronUpIcon } from "@/components/icons";
import { planForWeekday, WEEKDAY_LABELS, WEEKDAY_ORDER } from "@/lib/schedule";
import { SPLIT_PRESETS } from "@/lib/splits";
import { useTracker } from "@/lib/tracker-context";

export default function SchedulePage() {
  const { loading, routineDays, applySplit, swapRoutineDays } = useTracker();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return <ScreenSkeleton />;

  async function onApply(id: string) {
    if (!confirm("This replaces your current week plan and exercise lists. Continue?")) {
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await applySplit(id);
      setPickerOpen(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not apply split.");
    } finally {
      setSaving(false);
    }
  }

  async function onSwap(index: number, direction: -1 | 1) {
    const next = index + direction;
    if (next < 0 || next >= WEEKDAY_ORDER.length) return;
    setError(null);
    try {
      await swapRoutineDays(WEEKDAY_ORDER[index], WEEKDAY_ORDER[next]);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not swap days.");
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Routine"
        title="Week plan"
        action={
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="btn-primary px-4 py-2 text-sm"
          >
            Pick a weekly plan
          </button>
        }
      />
      <p className="mb-5 text-sm leading-6 text-mute">
        Tap a day to change the lifts. Start workout loads this list.
      </p>

      <div className="mb-5">
        <WeekTable editable />
      </div>

      <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-mute">
        Swap days
      </h2>

      <div className="space-y-2">
        {WEEKDAY_ORDER.map((weekday, index) => {
          const day = planForWeekday(routineDays, weekday);
          return (
            <div
              key={weekday}
              className="flex items-center gap-2 rounded-2xl bg-ink-800 px-2 py-2"
            >
              <div className="flex flex-col">
                <button
                  type="button"
                  aria-label={`Move ${WEEKDAY_LABELS[weekday].full} up`}
                  disabled={index === 0}
                  onClick={() => void onSwap(index, -1)}
                  className="rounded-lg p-1 text-mute disabled:opacity-30"
                >
                  <ChevronUpIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${WEEKDAY_LABELS[weekday].full} down`}
                  disabled={index === WEEKDAY_ORDER.length - 1}
                  onClick={() => void onSwap(index, 1)}
                  className="rounded-lg p-1 text-mute disabled:opacity-30"
                >
                  <ChevronDownIcon className="h-4 w-4" />
                </button>
              </div>
              <Link href={`/schedule/${weekday}`} className="min-w-0 flex-1 px-2 py-2">
                <p className="text-xs uppercase tracking-wide text-mute">
                  {WEEKDAY_LABELS[weekday].full}
                </p>
                <p className="font-semibold">{day.title}</p>
                <p className="text-xs text-mute">
                  {day.kind === "rest"
                    ? "Rest day"
                    : `${day.exercises.length} exercise${day.exercises.length === 1 ? "" : "s"}`}
                </p>
              </Link>
            </div>
          );
        })}
      </div>

      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}

      {pickerOpen ? (
        <div className="fixed inset-0 z-30 flex items-end bg-black/60 p-4 sm:items-center">
          <div className="w-full max-w-lg rounded-3xl border border-line bg-ink-900 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Pick a weekly plan</h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="text-sm text-mute"
              >
                Close
              </button>
            </div>
            <div className="space-y-2">
              {SPLIT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={saving}
                  onClick={() => void onApply(preset.id)}
                  className="w-full rounded-2xl bg-ink-800 px-4 py-3 text-left"
                >
                  <p className="font-semibold">{preset.name}</p>
                  <p className="mt-1 text-sm text-mute">{preset.blurb}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
