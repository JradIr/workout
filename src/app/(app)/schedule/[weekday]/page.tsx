"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { format, parseISO } from "date-fns";
import { ExercisePicker } from "@/components/exercise-picker";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import { planForWeekday, WEEKDAY_LABELS } from "@/lib/schedule";
import { useTracker } from "@/lib/tracker-context";
import type { RoutineExerciseDraft } from "@/lib/types";

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const next = index + direction;
  if (next < 0 || next >= items.length) return items;
  const copy = [...items];
  const [row] = copy.splice(index, 1);
  copy.splice(next, 0, row);
  return copy;
}

export default function RoutineDayPage({
  params,
}: {
  params: Promise<{ weekday: string }>;
}) {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <RoutineDayInner params={params} />
    </Suspense>
  );
}

function RoutineDayInner({
  params,
}: {
  params: Promise<{ weekday: string }>;
}) {
  const { weekday: weekdayParam } = use(params);
  const searchParams = useSearchParams();
  const weekday = Number(weekdayParam);
  const dateParam = searchParams.get("date");
  const { loading, routineDays, saveRoutineDay, markDayDone, unmarkDay, completions, workouts } =
    useTracker();

  const saved = planForWeekday(routineDays, weekday);
  const [title, setTitle] = useState<string | null>(null);
  const [rest, setRest] = useState<boolean | null>(null);
  const [exercises, setExercises] = useState<RoutineExerciseDraft[] | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNote, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading) return <ScreenSkeleton />;
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
    return (
      <p className="text-sm text-mute">
        Unknown day.{" "}
        <Link href="/schedule" className="text-lime">
          Back to schedule
        </Link>
      </p>
    );
  }

  const displayTitle = title ?? saved.title;
  const isRest = rest ?? saved.kind === "rest";
  const draft =
    exercises ??
    saved.exercises.map((exercise) => ({
      name: exercise.name,
      set_count: exercise.set_count,
      default_reps: exercise.default_reps,
    }));
  const logged = dateParam
    ? workouts.some(
        (workout) => format(parseISO(workout.performed_at), "yyyy-MM-dd") === dateParam,
      )
    : false;
  const marked = dateParam
    ? completions.find((item) => item.day === dateParam)
    : null;

  async function onSave() {
    setError(null);
    setSaving(true);
    try {
      await saveRoutineDay({
        weekday,
        kind: isRest ? "rest" : "workout",
        title: isRest ? "Rest" : displayTitle.trim() || "Workout",
        template_name: isRest ? null : displayTitle.trim() || "Workout",
        exercises: draft,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow={WEEKDAY_LABELS[weekday].full}
        title={isRest ? "Rest" : displayTitle}
      />

      {dateParam ? (
        <div className="mb-5 rounded-3xl border border-line bg-ink-800 p-4">
          <p className="text-xs uppercase tracking-wide text-mute">
            {format(parseISO(dateParam), "EEEE d MMM")}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {!isRest && !logged && !marked ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setBusy(true);
                  void markDayDone(dateParam, displayTitle).finally(() => setBusy(false));
                }}
                className="rounded-2xl border border-line px-4 py-2 text-sm"
              >
                Mark done (no numbers)
              </button>
            ) : null}
            {marked && !logged ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setBusy(true);
                  void unmarkDay(dateParam).finally(() => setBusy(false));
                }}
                className="rounded-2xl border border-line px-4 py-2 text-sm"
              >
                Undo
              </button>
            ) : null}
            <Link
              href={`/log?weekday=${weekday}&date=${dateParam}`}
              className="btn-primary px-4 py-2 text-sm font-medium"
            >
              Start workout
            </Link>
          </div>
        </div>
      ) : null}

      <label className="mb-4 flex items-center justify-between rounded-2xl bg-ink-800 px-4 py-3">
        <span>Rest day</span>
        <input
          type="checkbox"
          checked={isRest}
          onChange={(event) => setRest(event.target.checked)}
          className="h-4 w-4 accent-lime"
        />
      </label>

      {!isRest ? (
        <>
          <label className="mb-4 block">
            <span className="mb-1.5 block text-sm text-mute">Day name</span>
            <input
              value={displayTitle}
              onChange={(event) => setTitle(event.target.value)}
              className="field"
            />
          </label>

          <div className="space-y-3">
            {draft.map((exercise, index) => (
              <section key={`${exercise.name}-${index}`} className="rounded-3xl border border-line bg-ink-800 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex flex-col">
                    <button
                      type="button"
                      aria-label="Move up"
                      disabled={index === 0}
                      onClick={() => setExercises(moveItem(draft, index, -1))}
                      className="rounded-lg p-1 text-mute disabled:opacity-30"
                    >
                      <ChevronUpIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      disabled={index === draft.length - 1}
                      onClick={() => setExercises(moveItem(draft, index, 1))}
                      className="rounded-lg p-1 text-mute disabled:opacity-30"
                    >
                      <ChevronDownIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    value={exercise.name}
                    onChange={(event) =>
                      setExercises(
                        draft.map((item, row) =>
                          row === index ? { ...item, name: event.target.value } : item,
                        ),
                      )
                    }
                    className="field !px-3 !py-2"
                  />
                  <button
                    type="button"
                    aria-label="Remove exercise"
                    onClick={() =>
                      setExercises(draft.filter((_, row) => row !== index))
                    }
                    className="rounded-2xl p-2 text-mute hover:text-danger"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label>
                    <span className="mb-1 block text-xs text-mute">Sets</span>
                    <input
                      inputMode="numeric"
                      value={exercise.set_count}
                      onChange={(event) =>
                        setExercises(
                          draft.map((item, row) =>
                            row === index
                              ? {
                                  ...item,
                                  set_count: Math.min(
                                    20,
                                    Math.max(1, Number(event.target.value) || 1),
                                  ),
                                }
                              : item,
                          ),
                        )
                      }
                      className="field !py-2 font-mono"
                    />
                  </label>
                  <label>
                    <span className="mb-1 block text-xs text-mute">Default reps</span>
                    <input
                      inputMode="numeric"
                      value={exercise.default_reps ?? ""}
                      onChange={(event) =>
                        setExercises(
                          draft.map((item, row) =>
                            row === index
                              ? {
                                  ...item,
                                  default_reps: event.target.value
                                    ? Number(event.target.value)
                                    : null,
                                }
                              : item,
                          ),
                        )
                      }
                      className="field !py-2 font-mono"
                    />
                  </label>
                </div>
              </section>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line py-3 text-sm font-medium text-mute"
          >
            <PlusIcon className="h-4 w-4" />
            Add exercise
          </button>
        </>
      ) : (
        <p className="mb-4 text-sm text-mute">
          Rest days skip the streak check. You can still log a session if you train.
        </p>
      )}

      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}

      <button
        type="button"
        onClick={() => void onSave()}
        disabled={saving}
        className="btn-primary mt-5 w-full"
      >
        {saving ? "Saving..." : savedNote ? "Saved" : "Save day"}
      </button>

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(name) =>
          setExercises([...draft, { name, set_count: 3, default_reps: 8 }])
        }
      />
    </div>
  );
}
