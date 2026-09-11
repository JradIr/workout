"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { restSeconds, setRestSeconds, setShowRpe, showRpe } from "@/lib/prefs";
import { useTracker } from "@/lib/tracker-context";
import type { WeightUnit } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const { loading, profile, email, workouts, updateProfile, signOut, userId } =
    useTracker();
  const [name, setName] = useState<string | undefined>(undefined);
  const [unit, setUnit] = useState<WeightUnit | undefined>(undefined);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rpeOn, setRpeOn] = useState(false);
  const [rest, setRest] = useState(90);
  const displayName = name ?? profile?.display_name ?? "";
  const displayUnit = unit ?? profile?.unit ?? "kg";

  useEffect(() => {
    setRpeOn(showRpe(userId));
    setRest(restSeconds(userId));
  }, [userId]);

  if (loading) return <ScreenSkeleton />;

  async function onSave(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await updateProfile({ display_name: displayName.trim() || null, unit: displayUnit });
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

      <form onSubmit={(event) => void onSave(event)} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm text-mute">Display name</span>
          <input
            value={displayName}
            onChange={(event) => setName(event.target.value)}
            className="field"
          />
        </label>

        <fieldset>
          <legend className="mb-1.5 text-sm text-mute">Weight unit</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["kg", "lb"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setUnit(option)}
                className={`rounded-2xl py-3 font-medium ${
                  displayUnit === option ? "bg-lime text-ink-950" : "bg-ink-800 text-mute"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>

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
          <dd>{email ?? "—"}</dd>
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
