import { subDays } from "date-fns";
import type { Profile, Workout, WorkoutInsert } from "@/lib/types";

const STORAGE_KEY = "forge-demo-v1";

type DemoState = {
  profile: Profile;
  workouts: Workout[];
};

function id() {
  return crypto.randomUUID();
}

function seedWorkouts(userId: string): Workout[] {
  const now = new Date();
  const days = [12, 9, 6, 2];
  const plans: WorkoutInsert[] = [
    {
      title: "Push",
      notes: "Felt strong on bench.",
      performed_at: subDays(now, days[0]).toISOString(),
      exercises: [
        {
          name: "Bench Press",
          sets: [
            { reps: 8, weight: 60, rpe: 7 },
            { reps: 6, weight: 65, rpe: 8 },
            { reps: 5, weight: 70, rpe: 8.5 },
          ],
        },
        {
          name: "Overhead Press",
          sets: [
            { reps: 8, weight: 40, rpe: 7 },
            { reps: 8, weight: 42.5, rpe: 8 },
            { reps: 6, weight: 45, rpe: 9 },
          ],
        },
      ],
    },
    {
      title: "Pull",
      notes: "",
      performed_at: subDays(now, days[1]).toISOString(),
      exercises: [
        {
          name: "Deadlift",
          sets: [
            { reps: 5, weight: 100, rpe: 7 },
            { reps: 5, weight: 110, rpe: 8 },
            { reps: 3, weight: 120, rpe: 9 },
          ],
        },
        {
          name: "Barbell Row",
          sets: [
            { reps: 8, weight: 60, rpe: 7 },
            { reps: 8, weight: 60, rpe: 8 },
            { reps: 8, weight: 62.5, rpe: 8 },
          ],
        },
      ],
    },
    {
      title: "Legs",
      notes: "Squats felt smooth.",
      performed_at: subDays(now, days[2]).toISOString(),
      exercises: [
        {
          name: "Back Squat",
          sets: [
            { reps: 8, weight: 80, rpe: 7 },
            { reps: 6, weight: 90, rpe: 8 },
            { reps: 5, weight: 95, rpe: 8.5 },
          ],
        },
        {
          name: "Romanian Deadlift",
          sets: [
            { reps: 10, weight: 70, rpe: 7 },
            { reps: 8, weight: 75, rpe: 8 },
            { reps: 8, weight: 75, rpe: 8 },
          ],
        },
      ],
    },
    {
      title: "Push",
      notes: "",
      performed_at: subDays(now, days[3]).toISOString(),
      exercises: [
        {
          name: "Bench Press",
          sets: [
            { reps: 6, weight: 70, rpe: 7.5 },
            { reps: 5, weight: 75, rpe: 8.5 },
            { reps: 4, weight: 77.5, rpe: 9 },
          ],
        },
        {
          name: "Incline Dumbbell Press",
          sets: [
            { reps: 10, weight: 24, rpe: 7 },
            { reps: 8, weight: 26, rpe: 8 },
            { reps: 8, weight: 26, rpe: 8 },
          ],
        },
      ],
    },
  ];

  return plans.map((plan) => toWorkout(userId, plan));
}

function toWorkout(userId: string, input: WorkoutInsert): Workout {
  const created = input.performed_at;
  return {
    id: id(),
    user_id: userId,
    title: input.title,
    notes: input.notes || null,
    performed_at: input.performed_at,
    created_at: created,
    exercises: input.exercises.map((exercise, index) => ({
      id: id(),
      name: exercise.name,
      sort_order: index,
      sets: exercise.sets.map((set, setIndex) => ({
        id: id(),
        set_number: setIndex + 1,
        reps: set.reps,
        weight: set.weight,
        rpe: set.rpe,
        completed: true,
      })),
    })),
  };
}

function emptyState(): DemoState {
  const profile: Profile = {
    id: "demo-user",
    display_name: "Arjune",
    unit: "kg",
  };

  return {
    profile,
    workouts: seedWorkouts(profile.id),
  };
}

function readState(): DemoState {
  if (typeof window === "undefined") {
    return emptyState();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = emptyState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    return JSON.parse(raw) as DemoState;
  } catch {
    const seeded = emptyState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

const listeners = new Set<() => void>();
let clientSnapshot: DemoState | null = null;

const SERVER_SNAPSHOT: DemoState = {
  profile: {
    id: "demo-user",
    display_name: "Arjune",
    unit: "kg",
  },
  workouts: [],
};

function emit() {
  clientSnapshot = null;
  listeners.forEach((listener) => listener());
}

function writeState(state: DemoState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  emit();
}

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY) emit();
}

export function subscribeDemo(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function getDemoSnapshot() {
  clientSnapshot ??= readState();
  return clientSnapshot;
}

export function getDemoServerSnapshot() {
  return SERVER_SNAPSHOT;
}

export function isDemoServerSnapshot(state: DemoState) {
  return state === SERVER_SNAPSHOT;
}

export const demoStore = {
  load() {
    return readState();
  },
  saveWorkout(input: WorkoutInsert) {
    const state = readState();
    const workout = toWorkout(state.profile.id, input);
    state.workouts = [workout, ...state.workouts];
    writeState(state);
    return workout;
  },
  deleteWorkout(workoutId: string) {
    const state = readState();
    state.workouts = state.workouts.filter((workout) => workout.id !== workoutId);
    writeState(state);
  },
  updateProfile(patch: Partial<Pick<Profile, "display_name" | "unit">>) {
    const state = readState();
    state.profile = { ...state.profile, ...patch };
    writeState(state);
    return state.profile;
  },
};
