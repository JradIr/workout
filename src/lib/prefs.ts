const prefix = (userId: string, name: string) => `forge:${userId}:${name}`;

function read(userId: string | null, name: string) {
  if (!userId || typeof window === "undefined") return null;
  try {
    return localStorage.getItem(prefix(userId, name));
  } catch {
    return null;
  }
}

function write(userId: string | null, name: string, value: string) {
  if (!userId || typeof window === "undefined") return;
  try {
    localStorage.setItem(prefix(userId, name), value);
  } catch {
    // Private mode / quota.
  }
}

export function isOnboarded(userId: string | null) {
  return read(userId, "onboarded") === "1";
}

export function setOnboarded(userId: string | null) {
  write(userId, "onboarded", "1");
}

export function isCoachDismissed(userId: string | null) {
  return read(userId, "coach") === "1";
}

export function dismissCoach(userId: string | null) {
  write(userId, "coach", "1");
}

export function showRpe(userId: string | null) {
  return read(userId, "rpe") === "1";
}

export function setShowRpe(userId: string | null, on: boolean) {
  write(userId, "rpe", on ? "1" : "0");
}

export function restSeconds(userId: string | null) {
  const value = Number(read(userId, "rest"));
  return Number.isFinite(value) && value > 0 ? value : 90;
}

export function setRestSeconds(userId: string | null, seconds: number) {
  write(userId, "rest", String(seconds));
}

export type SessionDraft = {
  date: string;
  title: string;
  notes: string;
  weekday: number | null;
  exercises: {
    id: string;
    name: string;
    sets: {
      id: string;
      reps: string;
      weight: string;
      rpe: string;
      completed: boolean;
    }[];
  }[];
};

export function loadDraft(userId: string | null, date: string): SessionDraft | null {
  const raw = read(userId, `draft:${date}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionDraft;
  } catch {
    return null;
  }
}

export function saveDraft(userId: string | null, draft: SessionDraft) {
  write(userId, `draft:${draft.date}`, JSON.stringify(draft));
}

export function clearDraft(userId: string | null, date: string) {
  if (!userId || typeof window === "undefined") return;
  try {
    localStorage.removeItem(prefix(userId, `draft:${date}`));
  } catch {
    // ignore
  }
}
