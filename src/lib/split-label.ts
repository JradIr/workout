import type { RoutineDay } from "@/lib/types";

export function splitLabel(routine: RoutineDay[]) {
  const titles = new Set(
    routine.filter((day) => day.kind === "workout").map((day) => day.title),
  );
  if (titles.has("Push") && titles.has("Pull") && titles.has("Legs")) {
    return "Push/Pull/Legs";
  }
  if (titles.has("Upper") && titles.has("Lower")) return "Upper/Lower";
  if ([...titles].some((title) => title.toLowerCase().includes("full"))) {
    return "Full body";
  }
  if (titles.has("Chest") && titles.has("Back")) return "Bro split";
  return "your";
}
