"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { sortWorkout } from "@/lib/stats";
import { createClient } from "@/lib/supabase/client";
import type { Profile, WeightUnit, Workout, WorkoutInsert } from "@/lib/types";

type TrackerContextValue = {
  loading: boolean;
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  workouts: Workout[];
  error: string | null;
  refresh: () => Promise<void>;
  saveWorkout: (input: WorkoutInsert) => Promise<Workout>;
  deleteWorkout: (workoutId: string) => Promise<void>;
  updateProfile: (patch: {
    display_name?: string | null;
    unit?: WeightUnit;
  }) => Promise<void>;
  signOut: () => Promise<void>;
};

const TrackerContext = createContext<TrackerContextValue | null>(null);

type WorkoutRow = Omit<Workout, "exercises"> & {
  exercises: Array<
    Omit<Workout["exercises"][number], "sets"> & {
      sets: Workout["exercises"][number]["sets"];
    }
  >;
};

type AuthUser = {
  id: string;
  email?: string | null;
  user_metadata?: {
    full_name?: string;
    name?: string;
    display_name?: string;
  };
};

function mapWorkouts(rows: WorkoutRow[] | null): Workout[] {
  return (rows ?? []).map(sortWorkout);
}

function displayNameFrom(user: AuthUser) {
  return (
    user.user_metadata?.display_name ||
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Lifter"
  );
}

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [error, setError] = useState<string | null>(null);

  const applyUserData = useCallback(async (user: AuthUser | null) => {
    if (!user) {
      setUserId(null);
      setEmail(null);
      setProfile(null);
      setWorkouts([]);
      setLoading(false);
      return;
    }

    const supabase = createClient();
    setUserId(user.id);
    setEmail(user.email ?? null);

    let { data: profileRow, error: profileError } = await supabase
      .from("profiles")
      .select("id, display_name, unit")
      .eq("id", user.id)
      .maybeSingle();

    if (!profileRow) {
      const { data: created, error: upsertError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          display_name: displayNameFrom(user),
          unit: "kg",
        })
        .select("id, display_name, unit")
        .single();
      profileRow = created;
      profileError = upsertError;
    }

    const { data: workoutRows, error: workoutError } = await supabase
      .from("workouts")
      .select("*, exercises(*, sets(*))")
      .eq("user_id", user.id)
      .order("performed_at", { ascending: false });

    if (profileError) setError(profileError.message);
    if (workoutError) setError(workoutError.message);

    setProfile(
      (profileRow as Profile | null) ?? {
        id: user.id,
        display_name: displayNameFrom(user),
        unit: "kg",
      },
    );
    setWorkouts(mapWorkouts((workoutRows as WorkoutRow[] | null) ?? []));
    setLoading(false);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void applyUserData(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [applyUserData]);

  const refresh = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) {
      setError(userError.message);
      setLoading(false);
      return;
    }
    await applyUserData(user);
  }, [applyUserData]);

  const saveWorkout = useCallback(
    async (input: WorkoutInsert) => {
      if (!userId) throw new Error("Not signed in");
      const supabase = createClient();

      const { data: workoutRow, error: workoutError } = await supabase
        .from("workouts")
        .insert({
          user_id: userId,
          title: input.title,
          notes: input.notes || null,
          performed_at: input.performed_at,
        })
        .select("id")
        .single();

      if (workoutError || !workoutRow) {
        throw new Error(workoutError?.message ?? "Could not save workout");
      }

      for (const [index, exercise] of input.exercises.entries()) {
        const { data: exerciseRow, error: exerciseError } = await supabase
          .from("exercises")
          .insert({
            workout_id: workoutRow.id,
            name: exercise.name,
            sort_order: index,
          })
          .select("id")
          .single();

        if (exerciseError || !exerciseRow) {
          throw new Error(exerciseError?.message ?? "Could not save exercise");
        }

        if (exercise.sets.length === 0) continue;

        const { error: setError } = await supabase.from("sets").insert(
          exercise.sets.map((set, setIndex) => ({
            exercise_id: exerciseRow.id,
            set_number: setIndex + 1,
            reps: set.reps,
            weight: set.weight,
            rpe: set.rpe,
            completed: true,
          })),
        );

        if (setError) throw new Error(setError.message);
      }

      await refresh();
      return { id: workoutRow.id } as Workout;
    },
    [refresh, userId],
  );

  const deleteWorkout = useCallback(
    async (workoutId: string) => {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("workouts")
        .delete()
        .eq("id", workoutId);
      if (deleteError) throw new Error(deleteError.message);
      await refresh();
    },
    [refresh],
  );

  const updateProfile = useCallback(
    async (patch: { display_name?: string | null; unit?: WeightUnit }) => {
      if (!userId) throw new Error("Not signed in");
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("profiles")
        .update(patch)
        .eq("id", userId);
      if (updateError) throw new Error(updateError.message);
      await refresh();
    },
    [refresh, userId],
  );

  const signOut = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({
      loading,
      userId,
      email,
      profile,
      workouts,
      error,
      refresh,
      saveWorkout,
      deleteWorkout,
      updateProfile,
      signOut,
    }),
    [
      loading,
      userId,
      email,
      profile,
      workouts,
      error,
      refresh,
      saveWorkout,
      deleteWorkout,
      updateProfile,
      signOut,
    ],
  );

  return (
    <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>
  );
}

export function useTracker() {
  const context = useContext(TrackerContext);
  if (!context) {
    throw new Error("useTracker must be used inside TrackerProvider");
  }
  return context;
}
