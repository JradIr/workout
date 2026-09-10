export type WeightUnit = "kg" | "lb";

export type Profile = {
  id: string;
  display_name: string | null;
  unit: WeightUnit;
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
    }[];
  }[];
};
