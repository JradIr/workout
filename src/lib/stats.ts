import { endOfWeek, isWithinInterval, parseISO, startOfWeek } from "date-fns";
import type { Workout } from "@/lib/types";

function setVolume(reps: number | null, weight: number | null) {
  if (!reps || !weight) return 0;
  return reps * weight;
}

export function workoutVolume(workout: Workout) {
  return workout.exercises.reduce((total, exercise) => {
    return (
      total +
      exercise.sets.reduce(
        (sum, set) => sum + (set.completed ? setVolume(set.reps, set.weight) : 0),
        0,
      )
    );
  }, 0);
}

export function thisWeekWorkouts(workouts: Workout[], now = new Date()) {
  const start = startOfWeek(now, { weekStartsOn: 1 });
  const end = endOfWeek(now, { weekStartsOn: 1 });
  return workouts.filter((workout) =>
    isWithinInterval(parseISO(workout.performed_at), { start, end }),
  );
}

export function personalRecords(workouts: Workout[]) {
  const best = new Map<
    string,
    { name: string; weight: number; date: string; workoutId: string }
  >();

  for (const workout of workouts) {
    for (const exercise of workout.exercises) {
      for (const set of exercise.sets) {
        if (!set.completed || set.weight == null) continue;
        const current = best.get(exercise.name);
        if (!current || set.weight > current.weight) {
          best.set(exercise.name, {
            name: exercise.name,
            weight: set.weight,
            date: workout.performed_at,
            workoutId: workout.id,
          });
        }
      }
    }
  }

  return [...best.values()].sort((a, b) => b.weight - a.weight);
}

export function exerciseNames(workouts: Workout[]) {
  return [...new Set(workouts.flatMap((workout) => workout.exercises.map((e) => e.name)))].sort();
}

export function maxWeightSeries(workouts: Workout[], exerciseName: string) {
  return workouts
    .map((workout) => {
      const weights = workout.exercises
        .filter((exercise) => exercise.name === exerciseName)
        .flatMap((exercise) =>
          exercise.sets
            .filter((set) => set.completed && set.weight != null)
            .map((set) => set.weight as number),
        );
      if (weights.length === 0) return null;
      return {
        date: workout.performed_at,
        value: Math.max(...weights),
      };
    })
    .filter((point): point is { date: string; value: number } => point !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function volumeSeries(workouts: Workout[], exerciseName: string) {
  return workouts
    .map((workout) => {
      const volume = workout.exercises
        .filter((exercise) => exercise.name === exerciseName)
        .reduce((total, exercise) => {
          return (
            total +
            exercise.sets.reduce(
              (sum, set) =>
                sum + (set.completed ? setVolume(set.reps, set.weight) : 0),
              0,
            )
          );
        }, 0);
      if (volume === 0) return null;
      return { date: workout.performed_at, value: volume };
    })
    .filter((point): point is { date: string; value: number } => point !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function sortWorkout(workout: Workout): Workout {
  return {
    ...workout,
    exercises: [...workout.exercises]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((exercise) => ({
        ...exercise,
        sets: [...exercise.sets].sort((a, b) => a.set_number - b.set_number),
      })),
  };
}

export function lastExerciseSets(
  workouts: Workout[],
  name: string,
  excludeId?: string | null,
) {
  const match = workouts.find(
    (workout) =>
      workout.id !== excludeId &&
      workout.exercises.some((exercise) => exercise.name === name),
  );
  return match?.exercises.find((exercise) => exercise.name === name)?.sets ?? null;
}

export function lastSetLabel(
  workouts: Workout[],
  name: string,
  excludeId?: string | null,
) {
  const sets = lastExerciseSets(workouts, name, excludeId);
  if (!sets?.length) return "—";
  const last =
    [...sets].reverse().find((set) => set.weight != null || set.reps != null) ??
    sets.at(-1);
  if (!last) return "—";
  if (last.weight != null && last.reps != null) return `${last.weight}×${last.reps}`;
  if (last.weight != null) return String(last.weight);
  if (last.reps != null) return `${last.reps}r`;
  return "—";
}
