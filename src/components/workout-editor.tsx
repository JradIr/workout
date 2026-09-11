"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { ExercisePicker } from "@/components/exercise-picker";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import { WORKOUT_TEMPLATES } from "@/lib/exercises";
import { planForWeekday } from "@/lib/schedule";
import { lastExerciseSets } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";
import type { Workout } from "@/lib/types";

type DraftSet = {
  id: string;
  reps: string;
  weight: string;
  rpe: string;
  completed: boolean;
};

type DraftExercise = {
  id: string;
  name: string;
  sets: DraftSet[];
};

function newSet(previous?: Partial<DraftSet>): DraftSet {
  return {
    id: crypto.randomUUID(),
    reps: previous?.reps ?? "8",
    weight: previous?.weight ?? "",
    rpe: previous?.rpe ?? "",
    completed: previous?.completed ?? true,
  };
}

function setsFromHistory(
  workouts: Workout[],
  name: string,
  setCount: number,
  defaultReps: string,
): DraftSet[] {
  const last = lastExerciseSets(workouts, name);
  return Array.from({ length: setCount }, (_, index) => {
    const prev = last?.[index] ?? last?.at(-1);
    return newSet({
      reps: prev?.reps != null ? String(prev.reps) : defaultReps,
      weight: prev?.weight != null ? String(prev.weight) : "",
      rpe: prev?.rpe != null ? String(prev.rpe) : "",
      completed: true,
    });
  });
}

function parseNumber(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const next = index + direction;
  if (next < 0 || next >= items.length) return items;
  const copy = [...items];
  const [row] = copy.splice(index, 1);
  copy.splice(next, 0, row);
  return copy;
}

export function WorkoutEditor({
  plan,
  weekday,
  date: dateParam,
  workoutId,
}: {
  plan?: string | null;
  weekday?: number | null;
  date?: string | null;
  workoutId?: string | null;
}) {
  const router = useRouter();
  const { saveWorkout, updateWorkout, profile, routineDays, workouts } = useTracker();
  const unit = profile?.unit ?? "kg";
  const existing = workoutId ? workouts.find((item) => item.id === workoutId) : null;
  const routineDay =
    weekday != null ? planForWeekday(routineDays, weekday) : undefined;
  const titleFromRoutine = routineDay?.kind === "workout" ? routineDay.title : null;
  const template = WORKOUT_TEMPLATES.find(
    (item) => item.name.toLowerCase() === plan?.trim().toLowerCase(),
  );

  const [title, setTitle] = useState(
    existing?.title ?? titleFromRoutine ?? template?.name ?? "Workout",
  );
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [date, setDate] = useState(
    existing
      ? format(parseISO(existing.performed_at), "yyyy-MM-dd")
      : dateParam || format(new Date(), "yyyy-MM-dd"),
  );
  const [exercises, setExercises] = useState<DraftExercise[]>(() => {
    if (existing) {
      return existing.exercises.map((exercise) => ({
        id: exercise.id,
        name: exercise.name,
        sets: exercise.sets.map((set) => ({
          id: set.id,
          reps: set.reps != null ? String(set.reps) : "",
          weight: set.weight != null ? String(set.weight) : "",
          rpe: set.rpe != null ? String(set.rpe) : "",
          completed: set.completed,
        })),
      }));
    }
    if (routineDay && routineDay.kind === "workout" && routineDay.exercises.length > 0) {
      return routineDay.exercises.map((exercise) => ({
        id: crypto.randomUUID(),
        name: exercise.name,
        sets: setsFromHistory(
          workouts,
          exercise.name,
          exercise.set_count || 3,
          String(exercise.default_reps ?? 8),
        ),
      }));
    }
    if (template) {
      return template.exercises.map((name) => ({
        id: crypto.randomUUID(),
        name,
        sets: setsFromHistory(workouts, name, 3, "8"),
      }));
    }
    return [];
  });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave = useMemo(
    () => exercises.some((exercise) => exercise.name.trim().length > 0),
    [exercises],
  );

  function addExercise(name: string) {
    setExercises((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        name,
        sets: setsFromHistory(workouts, name, 3, "8"),
      },
    ]);
    if (title === "Workout") setTitle(name);
  }

  function applyTemplate(item: (typeof WORKOUT_TEMPLATES)[number]) {
    setTitle(item.name);
    setExercises(
      item.exercises.map((name) => ({
        id: crypto.randomUUID(),
        name,
        sets: setsFromHistory(workouts, name, 3, "8"),
      })),
    );
  }

  async function onSave() {
    setError(null);
    const payloadExercises = exercises
      .map((exercise) => ({
        name: exercise.name.trim(),
        sets: exercise.sets.map((set) => ({
          reps: parseNumber(set.reps),
          weight: parseNumber(set.weight),
          rpe: parseNumber(set.rpe),
          completed: set.completed,
        })),
      }))
      .filter((exercise) => exercise.name.length > 0);

    if (payloadExercises.length === 0) {
      setError("Add at least one exercise.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim() || "Workout",
        notes,
        performed_at: new Date(`${date}T12:00:00`).toISOString(),
        exercises: payloadExercises,
      };
      if (existing) {
        await updateWorkout(existing.id, payload);
        router.push(`/history/${existing.id}`);
      } else {
        const workout = await saveWorkout(payload);
        router.push(`/history/${workout.id}`);
      }
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2 sm:col-span-1">
          <span className="mb-1.5 block text-sm text-mute">Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="field"
          />
        </label>
        <label>
          <span className="mb-1.5 block text-sm text-mute">Date</span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="field"
          />
        </label>
      </div>

      {exercises.length === 0 ? (
        <div className="rounded-3xl border border-line bg-ink-800 p-4">
          <p className="mb-3 text-sm text-mute">Start from a template</p>
          <div className="grid grid-cols-3 gap-2">
            {WORKOUT_TEMPLATES.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => applyTemplate(item)}
                className="rounded-2xl bg-ink-700 px-3 py-3 text-sm font-semibold text-white"
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        {exercises.map((exercise, exerciseIndex) => (
          <section key={exercise.id} className="rounded-3xl border border-line bg-ink-800 p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex flex-col">
                <button
                  type="button"
                  aria-label="Move exercise up"
                  disabled={exerciseIndex === 0}
                  onClick={() =>
                    setExercises((current) => moveItem(current, exerciseIndex, -1))
                  }
                  className="rounded-lg p-1 text-mute disabled:opacity-30"
                >
                  <ChevronUpIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Move exercise down"
                  disabled={exerciseIndex === exercises.length - 1}
                  onClick={() =>
                    setExercises((current) => moveItem(current, exerciseIndex, 1))
                  }
                  className="rounded-lg p-1 text-mute disabled:opacity-30"
                >
                  <ChevronDownIcon className="h-4 w-4" />
                </button>
              </div>
              <input
                value={exercise.name}
                onChange={(event) =>
                  setExercises((current) =>
                    current.map((item) =>
                      item.id === exercise.id
                        ? { ...item, name: event.target.value }
                        : item,
                    ),
                  )
                }
                className="field !px-3 !py-2"
              />
              <button
                type="button"
                aria-label="Remove exercise"
                onClick={() =>
                  setExercises((current) =>
                    current.filter((item) => item.id !== exercise.id),
                  )
                }
                className="rounded-2xl p-2 text-mute hover:text-danger"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-2 grid grid-cols-[1.6rem_2rem_1fr_1fr_1fr_1.6rem] gap-2 text-[11px] uppercase tracking-wide text-mute">
              <span />
              <span>Set</span>
              <span>{unit}</span>
              <span>Reps</span>
              <span>RPE</span>
              <span />
            </div>

            <div className="space-y-2">
              {exercise.sets.map((set, setIndex) => (
                <div
                  key={set.id}
                  className="grid grid-cols-[1.6rem_2rem_1fr_1fr_1fr_1.6rem] items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={set.completed}
                    onChange={(event) =>
                      setExercises((current) =>
                        current.map((item) =>
                          item.id === exercise.id
                            ? {
                                ...item,
                                sets: item.sets.map((row) =>
                                  row.id === set.id
                                    ? { ...row, completed: event.target.checked }
                                    : row,
                                ),
                              }
                            : item,
                        ),
                      )
                    }
                    className="h-4 w-4 accent-lime"
                    aria-label={`Set ${setIndex + 1} completed`}
                  />
                  <span className="font-mono text-sm text-mute">{setIndex + 1}</span>
                  <input
                    inputMode="decimal"
                    value={set.weight}
                    onChange={(event) =>
                      setExercises((current) =>
                        current.map((item) =>
                          item.id === exercise.id
                            ? {
                                ...item,
                                sets: item.sets.map((row) =>
                                  row.id === set.id
                                    ? { ...row, weight: event.target.value }
                                    : row,
                                ),
                              }
                            : item,
                        ),
                      )
                    }
                    className="field !px-2 !py-2 font-mono"
                    placeholder="0"
                  />
                  <input
                    inputMode="numeric"
                    value={set.reps}
                    onChange={(event) =>
                      setExercises((current) =>
                        current.map((item) =>
                          item.id === exercise.id
                            ? {
                                ...item,
                                sets: item.sets.map((row) =>
                                  row.id === set.id
                                    ? { ...row, reps: event.target.value }
                                    : row,
                                ),
                              }
                            : item,
                        ),
                      )
                    }
                    className="field !px-2 !py-2 font-mono"
                    placeholder="0"
                  />
                  <input
                    inputMode="decimal"
                    value={set.rpe}
                    onChange={(event) =>
                      setExercises((current) =>
                        current.map((item) =>
                          item.id === exercise.id
                            ? {
                                ...item,
                                sets: item.sets.map((row) =>
                                  row.id === set.id
                                    ? { ...row, rpe: event.target.value }
                                    : row,
                                ),
                              }
                            : item,
                        ),
                      )
                    }
                    className="field !px-2 !py-2 font-mono"
                    placeholder="—"
                  />
                  <button
                    type="button"
                    aria-label="Delete set"
                    disabled={exercise.sets.length === 1}
                    onClick={() =>
                      setExercises((current) =>
                        current.map((item) =>
                          item.id === exercise.id
                            ? {
                                ...item,
                                sets: item.sets.filter((row) => row.id !== set.id),
                              }
                            : item,
                        ),
                      )
                    }
                    className="text-mute disabled:opacity-30 hover:text-danger"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setExercises((current) =>
                  current.map((item) =>
                    item.id === exercise.id
                      ? {
                          ...item,
                          sets: [...item.sets, newSet(item.sets.at(-1))],
                        }
                      : item,
                  ),
                )
              }
              className="mt-3 text-sm font-medium text-lime"
            >
              + Add set
            </button>
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setPickerOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line py-3 text-sm font-medium text-mute"
      >
        <PlusIcon className="h-4 w-4" />
        Add exercise
      </button>

      <label className="block">
        <span className="mb-1.5 block text-sm text-mute">Notes</span>
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="field min-h-24 resize-y"
          placeholder="How did it feel?"
        />
      </label>

      {error ? (
        <p className="rounded-2xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
      ) : null}

      <button
        type="button"
        onClick={() => void onSave()}
        disabled={saving || !canSave}
        className="btn-primary w-full"
      >
        {saving ? "Saving..." : existing ? "Save changes" : "Save workout"}
      </button>

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={addExercise}
      />
    </div>
  );
}
