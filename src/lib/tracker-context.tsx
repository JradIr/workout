"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { format } from "date-fns";
import { DEFAULT_SPLIT, exercisesForTitle, splitById } from "@/lib/splits";
import { sortWorkout } from "@/lib/stats";
import { createClient } from "@/lib/supabase/client";
import {
  isEquipmentId,
  isExperienceLevel,
  isTrainingGoal,
} from "@/lib/profile";
import type {
  BodyweightEntry,
  DayCompletion,
  EquipmentId,
  ExperienceLevel,
  Profile,
  RoutineDay,
  RoutineExercise,
  RoutineExerciseDraft,
  RoutineKind,
  TrainingGoal,
  WeightUnit,
  Workout,
  WorkoutInsert,
} from "@/lib/types";

const ROUTINE_SELECT =
  "id, user_id, weekday, kind, title, template_name, routine_exercises(id, routine_day_id, name, sort_order, set_count, default_reps)";

type ProfilePatch = {
  display_name?: string | null;
  unit?: WeightUnit;
  height_cm?: number | null;
  body_weight?: number | null;
  goal?: TrainingGoal | null;
  experience?: ExperienceLevel | null;
  equipment?: EquipmentId[];
  profile_completed_at?: string | null;
};

type TrackerContextValue = {
  loading: boolean;
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  workouts: Workout[];
  routineDays: RoutineDay[];
  completions: DayCompletion[];
  bodyweights: BodyweightEntry[];
  error: string | null;
  refresh: () => Promise<void>;
  saveWorkout: (input: WorkoutInsert) => Promise<Workout>;
  updateWorkout: (workoutId: string, input: WorkoutInsert) => Promise<void>;
  deleteWorkout: (workoutId: string) => Promise<void>;
  applySplit: (presetId: string) => Promise<void>;
  saveRoutineDay: (input: {
    weekday: number;
    kind: RoutineKind;
    title: string;
    template_name: string | null;
    exercises: RoutineExerciseDraft[];
  }) => Promise<void>;
  swapRoutineDays: (weekdayA: number, weekdayB: number) => Promise<void>;
  markDayDone: (day: string, title: string) => Promise<void>;
  unmarkDay: (day: string) => Promise<void>;
  saveBodyweight: (day: string, weight: number, unit: WeightUnit) => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<void>;
  signOut: () => Promise<void>;
};

function isMissingTable(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  const message = (error.message ?? "").toLowerCase();
  return (
    error.code === "PGRST205" ||
    error.code === "PGRST200" ||
    error.code === "42P01" ||
    message.includes("routine_days") ||
    message.includes("routine_exercises") ||
    message.includes("day_completions") ||
    message.includes("bodyweight") ||
    message.includes("schema cache")
  );
}

function mapProfile(
  row: Record<string, unknown> | null,
  userId: string,
  fallbackName: string,
): Profile {
  if (!row) {
    return {
      id: userId,
      display_name: fallbackName,
      unit: "kg",
      height_cm: null,
      body_weight: null,
      goal: null,
      experience: null,
      equipment: [],
    };
  }

  const goalValue = typeof row.goal === "string" ? row.goal : "";
  const experienceValue = typeof row.experience === "string" ? row.experience : "";

  return {
    id: String(row.id ?? userId),
    display_name: typeof row.display_name === "string" ? row.display_name : null,
    unit: row.unit === "lb" ? "lb" : "kg",
    height_cm: row.height_cm == null || !Number.isFinite(Number(row.height_cm))
      ? null
      : Number(row.height_cm),
    body_weight:
      row.body_weight == null || !Number.isFinite(Number(row.body_weight))
        ? null
        : Number(row.body_weight),
    goal: isTrainingGoal(goalValue) ? goalValue : null,
    experience: isExperienceLevel(experienceValue) ? experienceValue : null,
    equipment: Array.isArray(row.equipment)
      ? row.equipment.filter(
          (item): item is EquipmentId =>
            typeof item === "string" && isEquipmentId(item),
        )
      : [],
    profile_completed_at:
      "profile_completed_at" in row
        ? row.profile_completed_at == null
          ? null
          : String(row.profile_completed_at)
        : undefined,
  };
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

type WorkoutRow = Omit<Workout, "exercises"> & {
  exercises: Array<
    Omit<Workout["exercises"][number], "sets"> & {
      sets: Workout["exercises"][number]["sets"];
    }
  >;
};

type RoutineRow = Omit<RoutineDay, "exercises"> & {
  routine_exercises?: RoutineExercise[] | null;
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

function mapRoutineDays(rows: RoutineRow[] | null): RoutineDay[] {
  return (rows ?? []).map((row) => {
    const { routine_exercises, ...day } = row;
    return {
      ...day,
      weekday: Number(day.weekday),
      exercises: [...(routine_exercises ?? [])]
        .map((exercise) => ({
          ...exercise,
          sort_order: Number(exercise.sort_order),
          set_count: Number(exercise.set_count),
          default_reps:
            exercise.default_reps == null ? null : Number(exercise.default_reps),
        }))
        .sort((a, b) => a.sort_order - b.sort_order),
    };
  });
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

async function insertWorkoutExercises(
  supabase: ReturnType<typeof createClient>,
  workoutId: string,
  exercises: WorkoutInsert["exercises"],
) {
  for (const [index, exercise] of exercises.entries()) {
    const { data: exerciseRow, error: exerciseError } = await supabase
      .from("exercises")
      .insert({
        workout_id: workoutId,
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
        completed: set.completed ?? true,
      })),
    );

    if (setError) throw new Error(setError.message);
  }
}

async function replaceDayExercises(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  routineDayId: string,
  exercises: RoutineExerciseDraft[],
) {
  const { error: deleteError } = await supabase
    .from("routine_exercises")
    .delete()
    .eq("routine_day_id", routineDayId);
  if (deleteError) throw new Error(deleteError.message);

  const rows = exercises
    .map((exercise, index) => ({
      user_id: userId,
      routine_day_id: routineDayId,
      name: exercise.name.trim(),
      sort_order: index,
      set_count: exercise.set_count,
      default_reps: exercise.default_reps,
    }))
    .filter((exercise) => exercise.name.length > 0);

  if (rows.length === 0) return;
  const { error: insertError } = await supabase.from("routine_exercises").insert(rows);
  if (insertError) throw new Error(insertError.message);
}

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [routineDays, setRoutineDays] = useState<RoutineDay[]>([]);
  const [completions, setCompletions] = useState<DayCompletion[]>([]);
  const [bodyweights, setBodyweights] = useState<BodyweightEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const applyUserData = useCallback(async (user: AuthUser | null) => {
    if (!user) {
      setUserId(null);
      setEmail(null);
      setProfile(null);
      setWorkouts([]);
      setRoutineDays([]);
      setCompletions([]);
      setBodyweights([]);
      setLoading(false);
      return;
    }

    const supabase = createClient();
    setUserId(user.id);
    setEmail(user.email ?? null);

    let profileRow: Record<string, unknown> | null = null;
    let profileError: { code?: string; message?: string } | null = null;

    const fetched = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    profileRow = (fetched.data as Record<string, unknown> | null) ?? null;
    profileError = fetched.error;

    if (!profileRow) {
      const created = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          display_name: displayNameFrom(user),
          unit: "kg",
        })
        .select("*")
        .single();
      profileRow = (created.data as Record<string, unknown> | null) ?? null;
      profileError = created.error;
    }

    const legacyProfile =
      profileRow != null && !("profile_completed_at" in profileRow);

    const { data: workoutRows, error: workoutError } = await supabase
      .from("workouts")
      .select("*, exercises(*, sets(*))")
      .eq("user_id", user.id)
      .order("performed_at", { ascending: false });

    let routineRows: RoutineRow[] | null = null;
    let routineError: { code?: string; message: string } | null = null;

    const nested = await supabase
      .from("routine_days")
      .select(ROUTINE_SELECT)
      .eq("user_id", user.id);
    routineRows = (nested.data ?? null) as RoutineRow[] | null;
    routineError = nested.error;

    if (isMissingTable(routineError) && routineError?.message?.includes("routine_exercises")) {
      const fallback = await supabase
        .from("routine_days")
        .select("id, user_id, weekday, kind, title, template_name")
        .eq("user_id", user.id);
      routineRows = (fallback.data ?? null) as RoutineRow[] | null;
      routineError = fallback.error;
    }

    if (!isMissingTable(routineError) && (routineRows?.length ?? 0) === 0) {
      const { data: seeded, error: seedError } = await supabase
        .from("routine_days")
        .upsert(
          DEFAULT_SPLIT.days.map((day) => ({
            user_id: user.id,
            weekday: day.weekday,
            kind: day.kind,
            title: day.title,
            template_name: day.template_name,
          })),
          { onConflict: "user_id,weekday" },
        )
        .select(ROUTINE_SELECT);
      routineRows = (seeded ?? null) as RoutineRow[] | null;
      routineError = seedError;
    }

    let mappedRoutine = mapRoutineDays(routineRows as RoutineRow[] | null);
    const needsExercises = mappedRoutine.some(
      (day) => day.kind === "workout" && day.exercises.length === 0,
    );
    if (!isMissingTable(routineError) && needsExercises && mappedRoutine.length > 0) {
      const { data: existing } = await supabase
        .from("routine_exercises")
        .select("id")
        .eq("user_id", user.id)
        .limit(1);
      if (!existing?.length) {
        const rows = mappedRoutine.flatMap((day) => {
          const preset =
            DEFAULT_SPLIT.days.find((item) => item.weekday === day.weekday)?.exercises ??
            exercisesForTitle(day.title);
          return day.kind === "rest"
            ? []
            : preset.map((exercise, index) => ({
                user_id: user.id,
                routine_day_id: day.id,
                name: exercise.name,
                sort_order: index,
                set_count: exercise.set_count,
                default_reps: exercise.default_reps,
              }));
        });
        if (rows.length > 0) {
          await supabase.from("routine_exercises").insert(rows);
          const refreshed = await supabase
            .from("routine_days")
            .select(ROUTINE_SELECT)
            .eq("user_id", user.id);
          if (refreshed.data) {
            mappedRoutine = mapRoutineDays(refreshed.data as RoutineRow[]);
          }
        }
      }
    }

    const { data: completionRows, error: completionError } = await supabase
      .from("day_completions")
      .select("id, user_id, day, title")
      .eq("user_id", user.id)
      .order("day", { ascending: false });

    const { data: bodyweightRows, error: bodyweightError } = await supabase
      .from("bodyweight_entries")
      .select("id, user_id, day, weight, unit")
      .eq("user_id", user.id)
      .order("day", { ascending: true });

    if (isMissingTable(routineError) || isMissingTable(completionError)) {
      setError(
        "Weekly schedule needs a SQL update. Run supabase/schedule.sql then supabase/routines.sql in the SQL editor, then refresh.",
      );
    } else if (isMissingTable(bodyweightError)) {
      setError(
        "Bodyweight tracking needs a SQL update. Run supabase/routines.sql in the SQL editor, then refresh.",
      );
    } else if (legacyProfile) {
      setError(
        "Profile setup needs a SQL update. Run supabase/profile.sql in the SQL editor, then refresh.",
      );
    } else if (profileError) {
      setError(profileError.message ?? "Could not load profile.");
    } else if (workoutError) {
      setError(workoutError.message);
    } else if (routineError) {
      setError(routineError.message);
    } else if (completionError) {
      setError(completionError.message);
    } else if (bodyweightError) {
      setError(bodyweightError.message);
    } else {
      setError(null);
    }

    setProfile(mapProfile(profileRow, user.id, displayNameFrom(user)));
    setWorkouts(mapWorkouts((workoutRows as WorkoutRow[] | null) ?? []));
    setRoutineDays(mappedRoutine);
    setCompletions(
      ((completionRows as DayCompletion[] | null) ?? []).map((row) => ({
        ...row,
        day: String(row.day).slice(0, 10),
      })),
    );
    setBodyweights(
      ((bodyweightRows as BodyweightEntry[] | null) ?? []).map((row) => ({
        ...row,
        day: String(row.day).slice(0, 10),
        weight: Number(row.weight),
      })),
    );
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

      await insertWorkoutExercises(supabase, workoutRow.id, input.exercises);

      const day = format(new Date(input.performed_at), "yyyy-MM-dd");
      await supabase.from("day_completions").upsert(
        { user_id: userId, day, title: input.title },
        { onConflict: "user_id,day" },
      );

      await refresh();
      return { id: workoutRow.id } as Workout;
    },
    [refresh, userId],
  );

  const updateWorkout = useCallback(
    async (workoutId: string, input: WorkoutInsert) => {
      if (!userId) throw new Error("Not signed in");
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("workouts")
        .update({
          title: input.title,
          notes: input.notes || null,
          performed_at: input.performed_at,
        })
        .eq("id", workoutId);
      if (updateError) throw new Error(updateError.message);

      const { error: deleteError } = await supabase
        .from("exercises")
        .delete()
        .eq("workout_id", workoutId);
      if (deleteError) throw new Error(deleteError.message);

      await insertWorkoutExercises(supabase, workoutId, input.exercises);
      await refresh();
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

  const applySplit = useCallback(
    async (presetId: string) => {
      if (!userId) throw new Error("Not signed in");
      const supabase = createClient();
      const preset = splitById(presetId);
      const { data: days, error: dayError } = await supabase
        .from("routine_days")
        .upsert(
          preset.days.map((day) => ({
            user_id: userId,
            weekday: day.weekday,
            kind: day.kind,
            title: day.title,
            template_name: day.template_name,
          })),
          { onConflict: "user_id,weekday" },
        )
        .select("id, weekday");
      if (dayError || !days) throw new Error(dayError?.message ?? "Could not apply split");

      const { error: deleteError } = await supabase
        .from("routine_exercises")
        .delete()
        .eq("user_id", userId);
      if (deleteError) throw new Error(deleteError.message);

      const rows = preset.days.flatMap((day) => {
        const row = days.find((item) => Number(item.weekday) === day.weekday);
        if (!row || day.kind === "rest") return [];
        return day.exercises.map((exercise, index) => ({
          user_id: userId,
          routine_day_id: row.id,
          name: exercise.name,
          sort_order: index,
          set_count: exercise.set_count,
          default_reps: exercise.default_reps,
        }));
      });
      if (rows.length > 0) {
        const { error: insertError } = await supabase.from("routine_exercises").insert(rows);
        if (insertError) throw new Error(insertError.message);
      }
      await refresh();
    },
    [refresh, userId],
  );

  const saveRoutineDay = useCallback(
    async (input: {
      weekday: number;
      kind: RoutineKind;
      title: string;
      template_name: string | null;
      exercises: RoutineExerciseDraft[];
    }) => {
      if (!userId) throw new Error("Not signed in");
      const supabase = createClient();
      const existing = routineDays.find((day) => day.weekday === input.weekday);
      const { data: dayRow, error: dayError } = await supabase
        .from("routine_days")
        .upsert(
          {
            ...(existing?.id ? { id: existing.id } : {}),
            user_id: userId,
            weekday: input.weekday,
            kind: input.kind,
            title: input.title,
            template_name: input.template_name,
          },
          { onConflict: "user_id,weekday" },
        )
        .select("id")
        .single();
      if (dayError || !dayRow) throw new Error(dayError?.message ?? "Could not save day");
      await replaceDayExercises(
        supabase,
        userId,
        dayRow.id,
        input.kind === "rest" ? [] : input.exercises,
      );
      await refresh();
    },
    [refresh, routineDays, userId],
  );

  const swapRoutineDays = useCallback(
    async (weekdayA: number, weekdayB: number) => {
      if (!userId) throw new Error("Not signed in");
      const left = routineDays.find((day) => day.weekday === weekdayA);
      const right = routineDays.find((day) => day.weekday === weekdayB);
      if (!left?.id || !right?.id) throw new Error("Both days need to be saved first.");
      const supabase = createClient();
      const { error: leftError } = await supabase
        .from("routine_days")
        .update({
          title: right.title,
          kind: right.kind,
          template_name: right.template_name,
        })
        .eq("id", left.id);
      if (leftError) throw new Error(leftError.message);
      const { error: rightError } = await supabase
        .from("routine_days")
        .update({
          title: left.title,
          kind: left.kind,
          template_name: left.template_name,
        })
        .eq("id", right.id);
      if (rightError) throw new Error(rightError.message);

      const leftIds = left.exercises.map((exercise) => exercise.id);
      const rightIds = right.exercises.map((exercise) => exercise.id);
      if (leftIds.length > 0) {
        const { error: moveLeft } = await supabase
          .from("routine_exercises")
          .update({ routine_day_id: right.id })
          .in("id", leftIds);
        if (moveLeft) throw new Error(moveLeft.message);
      }
      if (rightIds.length > 0) {
        const { error: moveRight } = await supabase
          .from("routine_exercises")
          .update({ routine_day_id: left.id })
          .in("id", rightIds);
        if (moveRight) throw new Error(moveRight.message);
      }
      await refresh();
    },
    [refresh, routineDays, userId],
  );

  const markDayDone = useCallback(
    async (day: string, title: string) => {
      if (!userId) throw new Error("Not signed in");
      const supabase = createClient();
      const { error: saveError } = await supabase.from("day_completions").upsert(
        { user_id: userId, day, title },
        { onConflict: "user_id,day" },
      );
      if (saveError) throw new Error(saveError.message);
      await refresh();
    },
    [refresh, userId],
  );

  const unmarkDay = useCallback(
    async (day: string) => {
      if (!userId) throw new Error("Not signed in");
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("day_completions")
        .delete()
        .eq("user_id", userId)
        .eq("day", day);
      if (deleteError) throw new Error(deleteError.message);
      await refresh();
    },
    [refresh, userId],
  );

  const saveBodyweight = useCallback(
    async (day: string, weight: number, unit: WeightUnit) => {
      if (!userId) throw new Error("Not signed in");
      const supabase = createClient();
      const { error: saveError } = await supabase.from("bodyweight_entries").upsert(
        { user_id: userId, day, weight, unit },
        { onConflict: "user_id,day" },
      );
      if (saveError) throw new Error(saveError.message);
      await refresh();
    },
    [refresh, userId],
  );

  const updateProfile = useCallback(
    async (patch: ProfilePatch) => {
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
      routineDays,
      completions,
      bodyweights,
      error,
      refresh,
      saveWorkout,
      updateWorkout,
      deleteWorkout,
      applySplit,
      saveRoutineDay,
      swapRoutineDays,
      markDayDone,
      unmarkDay,
      saveBodyweight,
      updateProfile,
      signOut,
    }),
    [
      loading,
      userId,
      email,
      profile,
      workouts,
      routineDays,
      completions,
      bodyweights,
      error,
      refresh,
      saveWorkout,
      updateWorkout,
      deleteWorkout,
      applySplit,
      saveRoutineDay,
      swapRoutineDays,
      markDayDone,
      unmarkDay,
      saveBodyweight,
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
