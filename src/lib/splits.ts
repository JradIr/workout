import type { RoutineKind } from "@/lib/types";

export type SplitExercise = {
  name: string;
  set_count: number;
  default_reps: number;
};

export type SplitDay = {
  weekday: number;
  kind: RoutineKind;
  title: string;
  template_name: string | null;
  exercises: SplitExercise[];
};

export type SplitPreset = {
  id: string;
  name: string;
  blurb: string;
  days: SplitDay[];
};

function lift(name: string, setCount = 3, reps = 8): SplitExercise {
  return { name, set_count: setCount, default_reps: reps };
}

function rest(weekday: number): SplitDay {
  return {
    weekday,
    kind: "rest",
    title: "Rest",
    template_name: null,
    exercises: [],
  };
}

function workout(weekday: number, title: string, exercises: SplitExercise[]): SplitDay {
  return {
    weekday,
    kind: "workout",
    title,
    template_name: title,
    exercises,
  };
}

const PUSH = [
  lift("Bench Press", 4, 6),
  lift("Incline Dumbbell Press"),
  lift("Overhead Press", 3, 8),
  lift("Lateral Raise", 3, 12),
  lift("Tricep Pushdown", 3, 12),
];

const PULL = [
  lift("Deadlift", 3, 5),
  lift("Barbell Row", 4, 8),
  lift("Pull-up", 3, 8),
  lift("Face Pull", 3, 15),
  lift("Bicep Curl", 3, 10),
];

const LEGS = [
  lift("Back Squat", 4, 6),
  lift("Romanian Deadlift", 3, 8),
  lift("Leg Press", 3, 10),
  lift("Lunge", 3, 10),
  lift("Calf Raise", 3, 12),
];

const UPPER = [
  lift("Bench Press", 4, 6),
  lift("Overhead Press"),
  lift("Barbell Row", 4, 8),
  lift("Pull-up", 3, 8),
  lift("Lateral Raise", 3, 12),
  lift("Bicep Curl", 3, 10),
];

const LOWER = [
  lift("Back Squat", 4, 6),
  lift("Romanian Deadlift", 3, 8),
  lift("Leg Press", 3, 10),
  lift("Lunge", 3, 10),
  lift("Leg Curl", 3, 10),
  lift("Calf Raise", 3, 12),
];

const FULL_A = [
  lift("Back Squat", 3, 6),
  lift("Bench Press", 3, 8),
  lift("Barbell Row", 3, 8),
  lift("Lateral Raise", 3, 12),
];

const FULL_B = [
  lift("Deadlift", 3, 5),
  lift("Overhead Press", 3, 8),
  lift("Pull-up", 3, 8),
  lift("Lunge", 3, 10),
];

const FULL_C = [
  lift("Front Squat", 3, 8),
  lift("Incline Dumbbell Press", 3, 8),
  lift("Lat Pulldown", 3, 10),
  lift("Hip Thrust", 3, 10),
];

export const SPLIT_PRESETS: SplitPreset[] = [
  {
    id: "ppl",
    name: "Push / Pull / Legs",
    blurb: "Mon Push, Tue Pull, Wed Legs, then repeat with two rest days.",
    days: [
      workout(1, "Push", PUSH),
      workout(2, "Pull", PULL),
      workout(3, "Legs", LEGS),
      rest(4),
      workout(5, "Push", PUSH),
      workout(6, "Pull", PULL),
      rest(0),
    ],
  },
  {
    id: "upper-lower",
    name: "Upper / Lower",
    blurb: "Upper, Lower, Rest, Upper, Lower. Weekends off.",
    days: [
      workout(1, "Upper", UPPER),
      workout(2, "Lower", LOWER),
      rest(3),
      workout(4, "Upper", UPPER),
      workout(5, "Lower", LOWER),
      rest(6),
      rest(0),
    ],
  },
  {
    id: "full-body",
    name: "Full body",
    blurb: "Three lifting days, rest in between.",
    days: [
      workout(1, "Full body A", FULL_A),
      rest(2),
      workout(3, "Full body B", FULL_B),
      rest(4),
      workout(5, "Full body C", FULL_C),
      rest(6),
      rest(0),
    ],
  },
  {
    id: "bro",
    name: "Bro split",
    blurb: "Chest, Back, Shoulders, Arms, Legs. Weekend rest.",
    days: [
      workout(1, "Chest", [
        lift("Bench Press", 4, 6),
        lift("Incline Dumbbell Press"),
        lift("Cable Fly", 3, 12),
        lift("Dip", 3, 10),
      ]),
      workout(2, "Back", [
        lift("Deadlift", 3, 5),
        lift("Barbell Row", 4, 8),
        lift("Pull-up", 3, 8),
        lift("Lat Pulldown", 3, 10),
        lift("Face Pull", 3, 15),
      ]),
      workout(3, "Shoulders", [
        lift("Overhead Press", 4, 6),
        lift("Lateral Raise", 4, 12),
        lift("Face Pull", 3, 15),
      ]),
      workout(4, "Arms", [
        lift("Bicep Curl", 4, 10),
        lift("Tricep Pushdown", 3, 12),
        lift("Dip", 3, 10),
      ]),
      workout(5, "Legs", LEGS),
      rest(6),
      rest(0),
    ],
  },
];

export const DEFAULT_SPLIT = SPLIT_PRESETS[0];

export function splitById(id: string) {
  return SPLIT_PRESETS.find((preset) => preset.id === id) ?? DEFAULT_SPLIT;
}

export function exercisesForTitle(title: string) {
  for (const preset of SPLIT_PRESETS) {
    const day = preset.days.find(
      (item) => item.kind === "workout" && item.title.toLowerCase() === title.toLowerCase(),
    );
    if (day) return day.exercises;
  }
  return PUSH;
}
