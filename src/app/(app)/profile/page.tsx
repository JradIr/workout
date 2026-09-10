"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { useTracker } from "@/lib/tracker-context";
import type { WeightUnit } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const { loading, configured, profile, email, workouts, updateProfile, signOut } =
    useTracker();
  const [name, setName] = useState<string | undefined>(undefined);
  const [unit, setUnit] = useState<WeightUnit | undefined>(undefined);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const displayName = name ?? profile?.display_name ?? "";
  const displayUnit = unit ?? profile?.unit ?? "kg";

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
    router.push("/");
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

      <dl className="mt-8 space-y-3 rounded-3xl bg-ink-800 p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-mute">Email</dt>
          <dd>{email ?? "—"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-mute">Workouts logged</dt>
          <dd className="font-mono">{workouts.length}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-mute">Mode</dt>
          <dd>{configured ? "Supabase" : "Demo / local"}</dd>
        </div>
      </dl>

      {!configured ? (
        <div className="mt-5 rounded-3xl border border-line p-4 text-sm leading-6 text-mute">
          <p className="mb-2 font-medium text-white">Turn on real accounts</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Create a free project at supabase.com</li>
            <li>Run <code className="text-lime">supabase/schema.sql</code> in the SQL editor</li>
            <li>
              Copy URL + anon key into <code className="text-lime">.env.local</code>
            </li>
            <li>Restart the dev server</li>
          </ol>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="mt-6 w-full rounded-2xl border border-line py-3 text-sm text-mute"
        >
          Sign out
        </button>
      )}
    </div>
  );
}
