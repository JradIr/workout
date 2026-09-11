export type WeightUnit = "kg" | "lb";

export type TrainingGoal = "strength" | "hypertrophy" | "fat_loss" | "general";
export type ExperienceLevel = "beginner" | "intermediate" | "advanced";
export type EquipmentId =
  | "barbell"
  | "dumbbells"
  | "machines"
  | "cables"
  | "bodyweight";

export type Profile = {
  id: string;
  display_name: string | null;
  unit: WeightUnit;
  height_cm: number | null;
  body_weight: number | null;
  goal: TrainingGoal | null;
  experience: ExperienceLevel | null;
  equipment: EquipmentId[];
  /** undefined = column not in the database yet; null = new account, not finished */
  profile_completed_at?: string | null;
};

export type WorkoutSet = {
  id: string;
  set_number: number;
  reps: number | null;
  weight: number | null;
  rpe: number | null;
  completed: boolean;
};

export type WorkoutExercise = {
  id: string;
  name: string;
  sort_order: number;
  sets: WorkoutSet[];
};

export type Workout = {
  id: string;
  user_id: string;
  title: string;
  notes: string | null;
  performed_at: string;
  created_at: string;
  exercises: WorkoutExercise[];
};

export type WorkoutInsert = {
  title: string;
  notes: string;
  performed_at: string;
  exercises: {
    name: string;
    sets: {
      reps: number | null;
      weight: number | null;
      rpe: number | null;
      completed?: boolean;
    }[];
  }[];
};

export type RoutineKind = "workout" | "rest";

export type RoutineExercise = {
  id: string;
  routine_day_id: string;
  name: string;
  sort_order: number;
  set_count: number;
  default_reps: number | null;
};

export type RoutineExerciseDraft = {
  name: string;
  set_count: number;
  default_reps: number | null;
};

export type RoutineDay = {
  id: string;
  user_id: string;
  weekday: number;
  kind: RoutineKind;
  title: string;
  template_name: string | null;
  exercises: RoutineExercise[];
};

export type DayCompletion = {
  id: string;
  user_id: string;
  day: string;
  title: string;
};

export type BodyweightEntry = {
  id: string;
  user_id: string;
  day: string;
  weight: number;
  unit: WeightUnit;
};
