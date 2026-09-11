"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  BodyFields,
  GoalFields,
  draftFromProfile,
  emptyProfileDraft,
  type ProfileDraft,
} from "@/components/profile-fields";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { restSeconds, setRestSeconds, setShowRpe, showRpe } from "@/lib/prefs";
import {
  experienceLabel,
  goalLabel,
  heightCmFromDraft,
  parsePositive,
  validateBodyStats,
} from "@/lib/profile";
import { useTracker } from "@/lib/tracker-context";

export default function ProfilePage() {
  const router = useRouter();
  const { loading, profile, email, workouts, updateProfile, saveBodyweight, signOut, userId } =
    useTracker();
  const [draft, setDraft] = useState<ProfileDraft>(emptyProfileDraft());
  const [hydrated, setHydrated] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rpeOn, setRpeOn] = useState(false);
  const [rest, setRest] = useState(90);

  useEffect(() => {
    if (loading || hydrated) return;
    if (profile) setDraft(draftFromProfile(profile));
    setHydrated(true);
  }, [hydrated, loading, profile]);

  useEffect(() => {
    setRpeOn(showRpe(userId));
    setRest(restSeconds(userId));
  }, [userId]);

  if (loading || !hydrated) return <ScreenSkeleton />;

  async function onSave(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!draft.name.trim()) {
      setError("Enter your name.");
      return;
    }
    const bodyError = validateBodyStats(
      draft.unit,
      draft.weight,
      draft.heightCm,
      draft.heightFt,
      draft.heightIn,
    );
    if (bodyError) {
      setError(bodyError);
      return;
    }
    if (!draft.goal || !draft.experience) {
      setError("Pick a goal and experience.");
      return;
    }
    if (draft.equipment.length === 0) {
      setError("Pick at least one thing you can train with.");
      return;
    }
    const weight = parsePositive(draft.weight);
    const heightCm = heightCmFromDraft(
      draft.unit,
      draft.heightCm,
      draft.heightFt,
      draft.heightIn,
    );
    if (!weight || !heightCm) {
      setError("Enter weight and height.");
      return;
    }
    try {
      await saveBodyweight(format(new Date(), "yyyy-MM-dd"), weight, draft.unit);
      const patch = {
        display_name: draft.name.trim(),
        unit: draft.unit,
        height_cm: Math.round(heightCm * 10) / 10,
        body_weight: weight,
        goal: draft.goal,
        experience: draft.experience,
        equipment: draft.equipment,
        ...(profile?.profile_completed_at !== undefined
          ? {
              profile_completed_at:
                profile.profile_completed_at ?? new Date().toISOString(),
            }
          : {}),
      };
      await updateProfile(patch);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save");
    }
  }

  async function onSignOut() {
    await signOut();
    router.push("/login");
  }

  return (
    <div>
      <PageHeader eyebrow="Account" title="Profile" />

      <form onSubmit={(event) => void onSave(event)} className="space-y-8">
        <BodyFields draft={draft} onChange={setDraft} />
        <GoalFields draft={draft} onChange={setDraft} />

        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" className="btn-primary w-full">
          {saved ? "Saved" : "Save profile"}
        </button>
      </form>

      <section className="mt-8 rounded-3xl bg-ink-800 p-4">
        <h2 className="text-sm font-medium uppercase tracking-wide text-mute">Gym</h2>
        <label className="mt-4 flex items-center justify-between gap-3">
          <span>Show RPE</span>
          <input
            type="checkbox"
            checked={rpeOn}
            onChange={(event) => {
              setShowRpe(userId, event.target.checked);
              setRpeOn(event.target.checked);
            }}
            className="h-5 w-5 accent-lime"
          />
        </label>
        <p className="mt-4 text-sm text-mute">Rest timer after a checked set</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[60, 90, 120].map((seconds) => (
            <button
              key={seconds}
              type="button"
              onClick={() => {
                setRestSeconds(userId, seconds);
                setRest(seconds);
              }}
              className={`rounded-2xl py-2 text-sm font-medium ${
                rest === seconds ? "bg-lime text-ink-950" : "bg-ink-700 text-mute"
              }`}
            >
              {seconds}s
            </button>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-line bg-ink-800 p-4 text-sm leading-6 text-mute">
        <h2 className="font-medium text-white">How to use Forge</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Home is today. Start workout to record sets.</li>
          <li>Tap a week row to change the lifts.</li>
          <li>Add this site to your Home Screen for an app icon.</li>
        </ul>
      </section>

      <dl className="mt-8 space-y-3 rounded-3xl bg-ink-800 p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-mute">Email</dt>
          <dd className="truncate">{email ?? "—"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-mute">Goal</dt>
          <dd>{goalLabel(profile?.goal) ?? "—"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-mute">Experience</dt>
          <dd>{experienceLabel(profile?.experience) ?? "—"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-mute">Workouts logged</dt>
          <dd className="font-mono">{workouts.length}</dd>
        </div>
      </dl>

      <Link
        href="/schedule"
        className="mt-4 block rounded-2xl border border-line py-3 text-center text-sm font-medium"
      >
        Weekly plan
      </Link>

      <button
        type="button"
        onClick={() => void onSignOut()}
        className="mt-6 w-full rounded-2xl border border-line py-3 text-sm text-mute"
      >
        Sign out
      </button>
    </div>
  );
}
