import { addDays, addWeeks, format, parseISO, startOfWeek, subDays } from "date-fns";
import { DEFAULT_SPLIT } from "@/lib/splits";
import type { DayCompletion, RoutineDay, Workout } from "@/lib/types";

export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export const WEEKDAY_LABELS: Record<number, { short: string; full: string }> = {
  0: { short: "Sun", full: "Sunday" },
  1: { short: "Mon", full: "Monday" },
  2: { short: "Tue", full: "Tuesday" },
  3: { short: "Wed", full: "Wednesday" },
  4: { short: "Thu", full: "Thursday" },
  5: { short: "Fri", full: "Friday" },
  6: { short: "Sat", full: "Saturday" },
};

export const DEFAULT_ROUTINE = DEFAULT_SPLIT.days.map((day) => ({
  weekday: day.weekday,
  kind: day.kind,
  title: day.title,
  template_name: day.template_name,
}));

export function dayKey(date = new Date()) {
  return format(date, "yyyy-MM-dd");
}

export function todayLogHref(date = new Date()) {
  return `/log?weekday=${date.getDay()}&date=${dayKey(date)}`;
}

export function weekDates(now = new Date(), weekOffset = 0) {
  const start = addWeeks(startOfWeek(now, { weekStartsOn: 1 }), weekOffset);
  return WEEKDAY_ORDER.map((weekday, index) => {
    const date = addDays(start, index);
    return { weekday, date, key: dayKey(date) };
  });
}

export function planForWeekday(routine: RoutineDay[], weekday: number) {
  return (
    routine.find((day) => day.weekday === weekday) ?? {
      id: "",
      user_id: "",
      weekday,
      kind: "rest" as const,
      title: "Rest",
      template_name: null,
      exercises: [],
    }
  );
}

export function loggedOnDay(workouts: Workout[], key: string) {
  return workouts.some(
    (workout) => format(parseISO(workout.performed_at), "yyyy-MM-dd") === key,
  );
}

export function completedOnDay(completions: DayCompletion[], key: string) {
  return completions.find((item) => item.day === key) ?? null;
}

export function dayIsDone(
  workouts: Workout[],
  completions: DayCompletion[],
  key: string,
) {
  return loggedOnDay(workouts, key) || Boolean(completedOnDay(completions, key));
}

export function trainingStreak(
  routine: RoutineDay[],
  workouts: Workout[],
  completions: DayCompletion[],
  now = new Date(),
) {
  let streak = 0;
  for (let offset = 0; offset < 400; offset += 1) {
    const date = subDays(now, offset);
    const key = dayKey(date);
    const plan = planForWeekday(routine, date.getDay());
    if (plan.kind === "rest") continue;
    if (dayIsDone(workouts, completions, key)) {
      streak += 1;
      continue;
    }
    if (offset === 0) continue;
    break;
  }
  return streak;
}
