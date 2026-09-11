"use client";

import { useMemo, useState } from "react";
import { EXERCISE_LIBRARY } from "@/lib/exercises";

export function ExercisePicker({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (name: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [customName, setCustomName] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return EXERCISE_LIBRARY;
    return EXERCISE_LIBRARY.filter((name) => name.toLowerCase().includes(q));
  }, [query]);

  if (!open) return null;

  function pick(name: string) {
    onPick(name);
    setQuery("");
    setCustomName("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/60 p-4 sm:items-center">
      <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-ink-900 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Add exercise</h2>
          <button type="button" onClick={onClose} className="text-sm text-mute">
            Close
          </button>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="field mb-3"
          placeholder="Search movements"
        />
        <div className="mb-4 flex gap-2">
          <input
            value={customName}
            onChange={(event) => setCustomName(event.target.value)}
            className="field"
            placeholder="Custom name"
          />
          <button
            type="button"
            onClick={() => customName.trim() && pick(customName.trim())}
            className="btn-primary shrink-0 px-4"
          >
            Add
          </button>
        </div>
        <div className="space-y-1">
          {filtered.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => pick(name)}
              className="w-full rounded-2xl px-3 py-3 text-left text-sm hover:bg-ink-800"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
