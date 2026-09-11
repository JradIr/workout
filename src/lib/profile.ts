import type {
  EquipmentId,
  ExperienceLevel,
  TrainingGoal,
  WeightUnit,
} from "@/lib/types";

export const TRAINING_GOALS = [
  {
    id: "strength",
    label: "Get stronger",
    blurb: "Heavier lifts over time.",
  },
  {
    id: "hypertrophy",
    label: "Build muscle",
    blurb: "More size from the week plan.",
  },
  {
    id: "fat_loss",
    label: "Lose fat",
    blurb: "Keep lifting while the scale moves.",
  },
  {
    id: "general",
    label: "Stay consistent",
    blurb: "Show up and train.",
  },
] as const;

export const EXPERIENCE_LEVELS = [
  { id: "beginner", label: "New to the gym" },
  { id: "intermediate", label: "Some experience" },
  { id: "advanced", label: "Advanced" },
] as const;

export const EQUIPMENT_OPTIONS = [
  { id: "barbell", label: "Barbell" },
  { id: "dumbbells", label: "Dumbbells" },
  { id: "machines", label: "Machines" },
  { id: "cables", label: "Cables" },
  { id: "bodyweight", label: "Bodyweight" },
] as const;

export function isTrainingGoal(value: string): value is TrainingGoal {
  return TRAINING_GOALS.some((item) => item.id === value);
}

export function isExperienceLevel(value: string): value is ExperienceLevel {
  return EXPERIENCE_LEVELS.some((item) => item.id === value);
}

export function isEquipmentId(value: string): value is EquipmentId {
  return EQUIPMENT_OPTIONS.some((item) => item.id === value);
}

export function kgToLb(kg: number) {
  return kg * 2.2046226218;
}

export function lbToKg(lb: number) {
  return lb / 2.2046226218;
}

export function cmFromImperial(feet: number, inches: number) {
  return (feet * 12 + inches) * 2.54;
}

export function imperialFromCm(cm: number) {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches - feet * 12);
  if (inches === 12) return { feet: feet + 1, inches: 0 };
  return { feet, inches };
}

export function parsePositive(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function validateBodyStats(
  unit: WeightUnit,
  weight: string,
  heightCm: string,
  heightFt: string,
  heightIn: string,
) {
  const bodyWeight = parsePositive(weight);
  if (!bodyWeight) return "Enter your bodyweight.";
  if (unit === "kg" && (bodyWeight < 25 || bodyWeight > 400)) {
    return "Bodyweight should be between 25 and 400 kg.";
  }
  if (unit === "lb" && (bodyWeight < 55 || bodyWeight > 880)) {
    return "Bodyweight should be between 55 and 880 lb.";
  }

  const cm =
    unit === "kg"
      ? parsePositive(heightCm)
      : (() => {
          const feet = Number(heightFt);
          const inches = Number(heightIn);
          if (!Number.isFinite(feet) || !Number.isFinite(inches)) return null;
          if (feet < 3 || feet > 8 || inches < 0 || inches >= 12) return null;
          return cmFromImperial(feet, inches);
        })();

  if (!cm) return "Enter your height.";
  if (cm < 80 || cm > 250) return "Height looks off. Check the numbers.";
  return null;
}

export function heightCmFromDraft(
  unit: WeightUnit,
  heightCm: string,
  heightFt: string,
  heightIn: string,
) {
  if (unit === "kg") return parsePositive(heightCm);
  const feet = Number(heightFt);
  const inches = Number(heightIn);
  if (!Number.isFinite(feet) || !Number.isFinite(inches)) return null;
  return cmFromImperial(feet, inches);
}

export function goalLabel(goal: string | null | undefined) {
  return TRAINING_GOALS.find((item) => item.id === goal)?.label ?? null;
}

export function experienceLabel(level: string | null | undefined) {
  return EXPERIENCE_LEVELS.find((item) => item.id === level)?.label ?? null;
}

export function isProfileComplete(profile: {
  profile_completed_at?: string | null;
} | null) {
  if (!profile) return false;
  if (profile.profile_completed_at === undefined) return true;
  return profile.profile_completed_at != null;
}
