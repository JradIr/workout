export function ScreenSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-40 animate-pulse rounded-full bg-ink-700" />
      <div className="h-28 animate-pulse rounded-3xl bg-ink-800" />
      <div className="h-28 animate-pulse rounded-3xl bg-ink-800" />
      <div className="h-40 animate-pulse rounded-3xl bg-ink-800" />
    </div>
  );
}
