export const EXERCISE_LIBRARY = [
  "Back Squat",
  "Barbell Row",
  "Bench Press",
  "Bicep Curl",
  "Cable Fly",
  "Calf Raise",
  "Deadlift",
  "Dip",
  "Face Pull",
  "Front Squat",
  "Hip Thrust",
  "Incline Dumbbell Press",
  "Lat Pulldown",
  "Lateral Raise",
  "Leg Curl",
  "Leg Extension",
  "Leg Press",
  "Lunge",
  "Overhead Press",
  "Pull-up",
  "Push-up",
  "Romanian Deadlift",
  "Tricep Pushdown",
] as const;

export const WORKOUT_TEMPLATES = [
  {
    name: "Push",
    exercises: [
      "Bench Press",
      "Incline Dumbbell Press",
      "Overhead Press",
      "Lateral Raise",
      "Tricep Pushdown",
    ],
  },
  {
    name: "Pull",
    exercises: [
      "Deadlift",
      "Barbell Row",
      "Pull-up",
      "Face Pull",
      "Bicep Curl",
    ],
  },
  {
    name: "Legs",
    exercises: [
      "Back Squat",
      "Romanian Deadlift",
      "Leg Press",
      "Lunge",
      "Calf Raise",
    ],
  },
] as const;
