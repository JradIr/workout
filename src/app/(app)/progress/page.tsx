"use client";

import { useMemo, useState } from "react";
import { ProgressChart } from "@/components/progress-chart";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { exerciseNames, maxWeightSeries, volumeSeries } from "@/lib/stats";
import { useTracker } from "@/lib/tracker-context";
import Link from "next/link";

export default function ProgressPage() {
  const { loading, workouts, profile } = useTracker();
  const names = useMemo(() => exerciseNames(workouts), [workouts]);
  const [selected, setSelected] = useState<string | null>(null);
  const [metric, setMetric] = useState<"weight" | "volume">("weight");

  if (loading) return <ScreenSkeleton />;

  const exercise = selected && names.includes(selected) ? selected : names[0];
  const unit = profile?.unit ?? "kg";
  const data =
    exercise && metric === "weight"
      ? maxWeightSeries(workouts, exercise)
      : exercise
        ? volumeSeries(workouts, exercise)
        : [];

  return (
    <div>
      <PageHeader eyebrow="Trends" title="Progress" />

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
              Volume
            </button>
          </div>

          <ProgressChart
            data={data}
            unit={metric === "weight" ? unit : `${unit}·reps`}
          />
        </>
      )}
    </div>
  );
}
