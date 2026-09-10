"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { EXERCISE_LIBRARY, WORKOUT_TEMPLATES } from "@/lib/exercises";
import { useTracker } from "@/lib/tracker-context";
import { PlusIcon, TrashIcon } from "@/components/icons";

type DraftSet = {
  id: string;
  reps: string;
  weight: string;
  rpe: string;
};

type DraftExercise = {
  id: string;
  name: string;
  sets: DraftSet[];
};

function newSet(previous?: DraftSet): DraftSet {
  return {
    id: crypto.randomUUID(),
    reps: previous?.reps ?? "8",
    weight: previous?.weight ?? "",
    rpe: previous?.rpe ?? "",
  };
}

function newExercise(name: string): DraftExercise {
  return {
    id: crypto.randomUUID(),
    name,
    sets: [newSet(), newSet(), newSet()],
  };
}

function parseNumber(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function WorkoutEditor() {
  const router = useRouter();
  const { saveWorkout, profile } = useTracker();
  const unit = profile?.unit ?? "kg";
  const [title, setTitle] = useState("Workout");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [exercises, setExercises] = useState<DraftExercise[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return EXERCISE_LIBRARY;
    return EXERCISE_LIBRARY.filter((name) => name.toLowerCase().includes(q));
  }, [query]);

  function addExercise(name: string) {
    setExercises((current) => [...current, newExercise(name)]);
    setPickerOpen(false);
    setCustomName("");
    setQuery("");
    if (title === "Workout") setTitle(name);
  }

  function applyTemplate(template: (typeof WORKOUT_TEMPLATES)[number]) {
    setTitle(template.name);
    setExercises(template.exercises.map((name) => newExercise(name)));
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
        })),
      }))
      .filter((exercise) => exercise.name.length > 0);

    if (payloadExercises.length === 0) {
      setError("Add at least one exercise.");
      return;
    }

    setSaving(true);
    try {
      const workout = await saveWorkout({
        title: title.trim() || "Workout",
        notes,
        performed_at: new Date(`${date}T12:00:00`).toISOString(),
        exercises: payloadExercises,
      });
      router.push(`/history/${workout.id}`);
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
            {WORKOUT_TEMPLATES.map((template) => (
              <button
                key={template.name}
                type="button"
                onClick={() => applyTemplate(template)}
                className="rounded-2xl bg-ink-700 px-3 py-3 text-sm font-semibold text-white"
              >
                {template.name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        {exercises.map((exercise, exerciseIndex) => (
          <section key={exercise.id} className="rounded-3xl border border-line bg-ink-800 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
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

            <div className="mb-2 grid grid-cols-[2rem_1fr_1fr_1fr] gap-2 text-[11px] uppercase tracking-wide text-mute">
              <span>Set</span>
              <span>{unit}</span>
              <span>Reps</span>
              <span>RPE</span>
            </div>

            <div className="space-y-2">
              {exercise.sets.map((set, setIndex) => (
                <div
                  key={set.id}
                  className="grid grid-cols-[2rem_1fr_1fr_1fr] items-center gap-2"
                >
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
            {exerciseIndex === 0 ? (
              <p className="sr-only">First exercise</p>
            ) : null}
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
        disabled={saving}
        className="btn-primary w-full"
      >
        {saving ? "Saving..." : "Save workout"}
      </button>

      {pickerOpen ? (
        <div className="fixed inset-0 z-30 flex items-end bg-black/60 p-4 sm:items-center">
          <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-ink-900 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Add exercise</h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="text-sm text-mute"
              >
                Close
              </button>
            </div>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="field mb-3"
              placeholder="Search movements"
            />
            <div className="mb-4 flex gap-2">
              <input
                value={customName}
                onChange={(event) => setCustomName(event.target.value)}
                className="field"
                placeholder="Custom name"
              />
              <button
                type="button"
                onClick={() => customName.trim() && addExercise(customName.trim())}
                className="btn-primary shrink-0 px-4"
              >
                Add
              </button>
            </div>
            <div className="space-y-1">
              {filtered.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => addExercise(name)}
                  className="w-full rounded-2xl px-3 py-3 text-left text-sm hover:bg-ink-800"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
