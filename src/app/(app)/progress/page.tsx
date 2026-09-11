"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ProgressChart } from "@/components/progress-chart";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { exerciseNames, maxWeightSeries, volumeSeries } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";

export default function ProgressPage() {
  const { loading, workouts, profile, bodyweights, saveBodyweight } = useTracker();
  const names = useMemo(() => exerciseNames(workouts), [workouts]);
  const [selected, setSelected] = useState<string | null>(null);
  const [metric, setMetric] = useState<"weight" | "volume">("weight");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [bodyError, setBodyError] = useState<string | null>(null);

  if (loading) return <ScreenSkeleton />;

  const exercise = selected && names.includes(selected) ? selected : names[0];
  const unit = profile?.unit ?? "kg";
  const data =
    exercise && metric === "weight"
      ? maxWeightSeries(workouts, exercise)
      : exercise
        ? volumeSeries(workouts, exercise)
        : [];
  const bodySeries = bodyweights.map((entry) => ({
    date: `${entry.day}T12:00:00`,
    value: entry.weight,
  }));
  const today = format(new Date(), "yyyy-MM-dd");

  async function onSaveBody(event: React.FormEvent) {
    event.preventDefault();
    const weight = Number(body);
    if (!Number.isFinite(weight) || weight <= 0) {
      setBodyError("Enter a weight greater than 0.");
      return;
    }
    setBodyError(null);
    setSaving(true);
    try {
      await saveBodyweight(today, weight, unit);
      setBody("");
    } catch (saveError) {
      setBodyError(saveError instanceof Error ? saveError.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Trends" title="Progress" />

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-mute">
          Bodyweight
        </h2>
        <form onSubmit={(event) => void onSaveBody(event)} className="mb-4 flex gap-2">
          <input
            inputMode="decimal"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            className="field font-mono"
            placeholder={`Today (${unit})`}
          />
          <button type="submit" disabled={saving} className="btn-primary shrink-0 px-4">
            {saving ? "Saving..." : "Log"}
          </button>
        </form>
        {bodyError ? <p className="mb-3 text-sm text-danger">{bodyError}</p> : null}
        <ProgressChart
          data={bodySeries}
          unit={unit}
          empty="Log today's bodyweight to start the chart."
        />
      </section>

      {names.length === 0 ? (
        <EmptyState
          title="No lifts to chart"
          body="Log a few sessions first. Bench, squat, and deadlift charts show up automatically."
          action={
            <Link href="/log" className="btn-primary">
              Log a workout
            </Link>
          }
        />
      ) : (
        <>
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-mute">
            Lift PRs
          </h2>
          <label className="mb-4 block">
            <span className="mb-1.5 block text-sm text-mute">Exercise</span>
            <select
              value={exercise}
              onChange={(event) => setSelected(event.target.value)}
              className="field"
            >
              {names.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <div className="mb-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMetric("weight")}
              className={`rounded-2xl py-2 text-sm font-medium ${
                metric === "weight" ? "bg-lime text-ink-950" : "bg-ink-800 text-mute"
              }`}
            >
              Max weight
            </button>
            <button
              type="button"
              onClick={() => setMetric("volume")}
              className={`rounded-2xl py-2 text-sm font-medium ${
                metric === "volume" ? "bg-lime text-ink-950" : "bg-ink-800 text-mute"
              }`}
            >
              {unit} lifted
            </button>
          </div>

          <ProgressChart
            data={data}
            unit={metric === "weight" ? unit : `${unit}·reps`}
            empty="Log this lift a couple of times to see a chart."
          />
        </>
      )}
    </div>
  );
}
