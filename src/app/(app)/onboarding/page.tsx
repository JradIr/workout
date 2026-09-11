"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { setOnboarded } from "@/lib/prefs";
import { SPLIT_PRESETS } from "@/lib/splits";
import { useTracker } from "@/lib/tracker-context";
import type { WeightUnit } from "@/lib/types";

export default function OnboardingPage() {
  const router = useRouter();
  const { loading, userId, profile, applySplit, updateProfile } = useTracker();
  const [step, setStep] = useState<1 | 2>(1);
  const [splitId, setSplitId] = useState("ppl");
  const [name, setName] = useState(profile?.display_name ?? "");
  const [unit, setUnit] = useState<WeightUnit>(profile?.unit ?? "kg");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return <ScreenSkeleton />;

  async function onFinish() {
    setError(null);
    setSaving(true);
    try {
      await applySplit(splitId);
      await updateProfile({
        display_name: name.trim() || profile?.display_name,
        unit,
      });
      setOnboarded(userId);
      router.replace("/dashboard");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-4">
      <p className="text-xs uppercase tracking-wide text-mute">Welcome to Forge</p>
      <h1 className="mt-2 text-3xl font-semibold">
        {step === 1 ? "How many days do you train?" : "Your name and units"}
      </h1>
      <p className="mt-2 text-sm leading-6 text-mute">
        {step === 1
          ? "Pick a weekly plan. You can change the lifts on any day after this."
          : "This is just for Home. You can change it later in Profile."}
      </p>

      {step === 1 ? (
        <div className="mt-6 space-y-2">
          {SPLIT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSplitId(preset.id)}
              className={`w-full rounded-2xl px-4 py-4 text-left ${
                splitId === preset.id
                  ? "bg-lime text-ink-950"
                  : "bg-ink-800 text-white"
              }`}
            >
              <p className="font-semibold">{preset.name}</p>
              <p
                className={`mt-1 text-sm ${
                  splitId === preset.id ? "text-ink-950/70" : "text-mute"
                }`}
              >
                {preset.blurb}
              </p>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setStep(2)}
            className="btn-primary mt-4 w-full"
          >
            Continue
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm text-mute">Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="field"
              placeholder="Arjune"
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
                    unit === option ? "bg-lime text-ink-950" : "bg-ink-800 text-mute"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button
            type="button"
            onClick={() => void onFinish()}
            disabled={saving}
            className="btn-primary w-full"
          >
            {saving ? "Saving..." : "Go to today"}
          </button>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full text-sm text-mute"
          >
            Back
          </button>
        </div>
      )}
    </div>
  );
}
