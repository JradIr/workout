"use client";

import { useEffect, useState } from "react";

export function RestTimer({
  seconds,
  onClose,
}: {
  seconds: number;
  onClose: () => void;
}) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    setLeft(seconds);
  }, [seconds]);

  useEffect(() => {
    if (left <= 0) {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(200);
      }
      return;
    }
    const timer = window.setInterval(() => {
      setLeft((value) => value - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [left]);

  const minutes = Math.floor(Math.max(left, 0) / 60);
  const secs = String(Math.max(left, 0) % 60).padStart(2, "0");

  return (
    <div className="fixed inset-x-0 bottom-[4.75rem] z-30 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl border border-line bg-ink-800 px-4 py-3 shadow-xl md:bottom-6 md:max-w-md">
      <p className={`font-mono text-xl ${left <= 0 ? "text-lime" : "text-white"}`}>
        {left <= 0 ? "Go" : `${minutes}:${secs}`}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setLeft((value) => value + 15)}
          className="rounded-xl bg-ink-700 px-3 py-2 text-sm"
        >
          +15s
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl px-3 py-2 text-sm text-mute"
        >
          Skip
        </button>
      </div>
    </div>
  );
}
