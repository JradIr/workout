"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BodyFields,
  GoalFields,
  draftFromProfile,
  emptyProfileDraft,
} from "@/components/profile-fields";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { format } from "date-fns";
import { setOnboarded } from "@/lib/prefs";
import {
  heightCmFromDraft,
  parsePositive,
  validateBodyStats,
} from "@/lib/profile";
import { SPLIT_PRESETS } from "@/lib/splits";
import { useTracker } from "@/lib/tracker-context";

export default function OnboardingPage() {
  const router = useRouter();
  const { loading, userId, profile, applySplit, updateProfile, saveBodyweight, signOut } =
    useTracker();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [splitId, setSplitId] = useState("ppl");
  const [draft, setDraft] = useState(() => emptyProfileDraft());
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loading || hydrated) return;
    setDraft(profile ? draftFromProfile(profile) : emptyProfileDraft());
    setHydrated(true);
  }, [hydrated, loading, profile]);

  if (loading || !hydrated) return <ScreenSkeleton />;

  function goNext() {
    setError(null);
    if (step === 1) {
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
      setStep(2);
      return;
    }
    if (!draft.goal) {
      setError("Pick a goal.");
      return;
    }
    if (!draft.experience) {
      setError("Pick your experience.");
      return;
    }
    if (draft.equipment.length === 0) {
      setError("Pick at least one thing you can train with.");
      return;
    }
    setStep(3);
  }

  async function onFinish() {
    setError(null);
    const weight = parsePositive(draft.weight);
    const heightCm = heightCmFromDraft(
      draft.unit,
      draft.heightCm,
      draft.heightFt,
      draft.heightIn,
    );
    if (!draft.goal || !draft.experience || !weight || !heightCm) {
      setError("Finish your profile first.");
      setStep(1);
      return;
    }

    setSaving(true);
    try {
      await applySplit(splitId);
      await saveBodyweight(format(new Date(), "yyyy-MM-dd"), weight, draft.unit);
      await updateProfile({
        display_name: draft.name.trim(),
        unit: draft.unit,
        height_cm: Math.round(heightCm * 10) / 10,
        body_weight: weight,
        goal: draft.goal,
        experience: draft.experience,
        equipment: draft.equipment,
        profile_completed_at: new Date().toISOString(),
      });
      setOnboarded(userId);
      router.replace("/dashboard");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function onSignOut() {
    await signOut();
    router.push("/login");
  }

  const titles = {
    1: "Complete your profile",
    2: "Goal and preferences",
    3: "Pick a weekly plan",
  };
  const copy = {
    1: "New accounts need this once. Weight and height stay on your profile.",
    2: "This is so Home can talk like a gym, not a blank tracker.",
    3: "You can change the lifts on any day after this.",
  };

  return (
    <div className="mx-auto max-w-md py-4">
      <p className="text-xs uppercase tracking-wide text-mute">
        Step {step} of 3 · required
      </p>
      <h1 className="mt-2 text-3xl font-semibold">{titles[step]}</h1>
      <p className="mt-2 text-sm leading-6 text-mute">{copy[step]}</p>

      {step === 1 ? (
        <div className="mt-6">
          <BodyFields draft={draft} onChange={setDraft} />
        </div>
      ) : null}

      {step === 2 ? (
        <div className="mt-6">
          <GoalFields draft={draft} onChange={setDraft} />
        </div>
      ) : null}

      {step === 3 ? (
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
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}

      {step < 3 ? (
        <button type="button" onClick={goNext} className="btn-primary mt-6 w-full">
          Continue
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void onFinish()}
          disabled={saving}
          className="btn-primary mt-6 w-full"
        >
          {saving ? "Saving..." : "Go to today"}
        </button>
      )}

      {step > 1 ? (
        <button
          type="button"
          onClick={() => {
            setError(null);
            setStep((value) => (value === 3 ? 2 : 1));
          }}
          className="mt-3 w-full text-sm text-mute"
        >
          Back
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => void onSignOut()}
        className="mt-8 w-full text-sm text-mute"
      >
        Wrong account? Sign out
      </button>
    </div>
  );
}
