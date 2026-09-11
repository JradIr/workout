"use client";

import {
  EQUIPMENT_OPTIONS,
  EXPERIENCE_LEVELS,
  TRAINING_GOALS,
  cmFromImperial,
  imperialFromCm,
  kgToLb,
  lbToKg,
  parsePositive,
} from "@/lib/profile";
import type {
  EquipmentId,
  ExperienceLevel,
  TrainingGoal,
  WeightUnit,
} from "@/lib/types";

export type ProfileDraft = {
  name: string;
  unit: WeightUnit;
  weight: string;
  heightCm: string;
  heightFt: string;
  heightIn: string;
  goal: TrainingGoal | "";
  experience: ExperienceLevel | "";
  equipment: EquipmentId[];
};

export function emptyProfileDraft(
  name = "",
  unit: WeightUnit = "kg",
): ProfileDraft {
  return {
    name,
    unit,
    weight: "",
    heightCm: "",
    heightFt: "5",
    heightIn: "8",
    goal: "",
    experience: "",
    equipment: [],
  };
}

export function draftFromProfile(input: {
  display_name: string | null;
  unit: WeightUnit;
  body_weight: number | null;
  height_cm: number | null;
  goal: TrainingGoal | null;
  experience: ExperienceLevel | null;
  equipment: EquipmentId[];
}): ProfileDraft {
  const imperial = input.height_cm != null ? imperialFromCm(input.height_cm) : null;
  return {
    name: input.display_name ?? "",
    unit: input.unit,
    weight: input.body_weight != null ? String(input.body_weight) : "",
    heightCm: input.height_cm != null ? String(Math.round(input.height_cm)) : "",
    heightFt: imperial ? String(imperial.feet) : "5",
    heightIn: imperial ? String(imperial.inches) : "8",
    goal: input.goal ?? "",
    experience: input.experience ?? "",
    equipment: input.equipment,
  };
}

export function switchDraftUnit(draft: ProfileDraft, unit: WeightUnit): ProfileDraft {
  if (draft.unit === unit) return draft;
  const weight = parsePositive(draft.weight);
  const next: ProfileDraft = { ...draft, unit };
  if (weight) {
    next.weight =
      unit === "lb"
        ? String(Math.round(kgToLb(weight)))
        : String(Math.round(lbToKg(weight) * 10) / 10);
  }
  if (unit === "lb") {
    const cm = parsePositive(draft.heightCm);
    if (cm) {
      const imperial = imperialFromCm(cm);
      next.heightFt = String(imperial.feet);
      next.heightIn = String(imperial.inches);
    }
  } else {
    const feet = Number(draft.heightFt);
    const inches = Number(draft.heightIn);
    if (Number.isFinite(feet) && Number.isFinite(inches)) {
      next.heightCm = String(Math.round(cmFromImperial(feet, inches)));
    }
  }
  return next;
}

function ChoiceButton({
  selected,
  label,
  blurb,
  onClick,
}: {
  selected: boolean;
  label: string;
  blurb?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-2xl px-4 py-4 text-left ${
        selected ? "bg-lime text-ink-950" : "bg-ink-800 text-white"
      }`}
    >
      <p className="font-semibold">{label}</p>
      {blurb ? (
        <p className={`mt-1 text-sm ${selected ? "text-ink-950/70" : "text-mute"}`}>
          {blurb}
        </p>
      ) : null}
    </button>
  );
}

export function BodyFields({
  draft,
  onChange,
}: {
  draft: ProfileDraft;
  onChange: (draft: ProfileDraft) => void;
}) {
  return (
    <div className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm text-mute">Name</span>
        <input
          value={draft.name}
          onChange={(event) => onChange({ ...draft, name: event.target.value })}
          className="field"
          placeholder="Your name"
          autoComplete="name"
        />
      </label>

      <fieldset>
        <legend className="mb-1.5 text-sm text-mute">Units</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["kg", "lb"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onChange(switchDraftUnit(draft, option))}
              className={`rounded-2xl py-3 font-medium ${
                draft.unit === option ? "bg-lime text-ink-950" : "bg-ink-800 text-mute"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="mb-1.5 block text-sm text-mute">
          Bodyweight ({draft.unit})
        </span>
        <input
          inputMode="decimal"
          value={draft.weight}
          onChange={(event) => onChange({ ...draft, weight: event.target.value })}
          className="field font-mono"
          placeholder={draft.unit === "kg" ? "75" : "165"}
        />
      </label>

      {draft.unit === "kg" ? (
        <label className="block">
          <span className="mb-1.5 block text-sm text-mute">Height (cm)</span>
          <input
            inputMode="numeric"
            value={draft.heightCm}
            onChange={(event) =>
              onChange({ ...draft, heightCm: event.target.value })
            }
            className="field font-mono"
            placeholder="175"
          />
        </label>
      ) : (
        <fieldset>
          <legend className="mb-1.5 text-sm text-mute">Height</legend>
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="mb-1.5 block text-xs text-mute">Feet</span>
              <input
                inputMode="numeric"
                value={draft.heightFt}
                onChange={(event) =>
                  onChange({ ...draft, heightFt: event.target.value })
                }
                className="field font-mono"
                placeholder="5"
              />
            </label>
            <label>
              <span className="mb-1.5 block text-xs text-mute">Inches</span>
              <input
                inputMode="numeric"
                value={draft.heightIn}
                onChange={(event) =>
                  onChange({ ...draft, heightIn: event.target.value })
                }
                className="field font-mono"
                placeholder="8"
              />
            </label>
          </div>
        </fieldset>
      )}
    </div>
  );
}

export function GoalFields({
  draft,
  onChange,
}: {
  draft: ProfileDraft;
  onChange: (draft: ProfileDraft) => void;
}) {
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm text-mute">Goal</legend>
        <div className="space-y-2">
          {TRAINING_GOALS.map((item) => (
            <ChoiceButton
              key={item.id}
              selected={draft.goal === item.id}
              label={item.label}
              blurb={item.blurb}
              onClick={() => onChange({ ...draft, goal: item.id })}
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm text-mute">Experience</legend>
        <div className="space-y-2">
          {EXPERIENCE_LEVELS.map((item) => (
            <ChoiceButton
              key={item.id}
              selected={draft.experience === item.id}
              label={item.label}
              onClick={() => onChange({ ...draft, experience: item.id })}
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm text-mute">What can you train with?</legend>
        <div className="flex flex-wrap gap-2">
          {EQUIPMENT_OPTIONS.map((item) => {
            const on = draft.equipment.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...draft,
                    equipment: on
                      ? draft.equipment.filter((value) => value !== item.id)
                      : [...draft.equipment, item.id],
                  })
                }
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  on ? "bg-lime text-ink-950" : "bg-ink-800 text-mute"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
