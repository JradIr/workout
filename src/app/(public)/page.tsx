import Link from "next/link";
import { ChartIcon, HistoryIcon, PlusIcon } from "@/components/icons";

const features = [
  {
    title: "Log in seconds",
    body: "Push, Pull, and Legs templates, plus custom exercises, sets, reps, and RPE.",
    icon: PlusIcon,
  },
  {
    title: "See your history",
    body: "Every session stays on your account so you can check last week’s numbers at the gym.",
    icon: HistoryIcon,
  },
  {
    title: "Watch PRs climb",
    body: "Max weight and volume charts for each lift, so progress is obvious.",
    icon: ChartIcon,
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-mute">
            Workout tracker
          </p>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Log every set. Watch the PRs stack.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-mute sm:text-lg">
            Forge is a mobile-first gym log with real accounts. Sign in with
            Google or email, then track workouts, history, and progress from
            your phone.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className="btn-primary w-full sm:w-auto sm:px-6">
              Get started
            </Link>
            <Link
              href="/login"
              className="rounded-2xl border border-line px-6 py-3 text-center font-medium"
            >
              Log in
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-ink-800 p-5">
          <p className="text-xs uppercase tracking-wide text-mute">This week</p>
          <p className="mt-3 font-mono text-4xl font-semibold text-lime">4</p>
          <p className="text-sm text-mute">workouts logged</p>
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-ink-700 px-4 py-3">
              <span>Bench Press</span>
              <span className="font-mono text-lime">77.5 kg</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-ink-700 px-4 py-3">
              <span>Back Squat</span>
              <span className="font-mono text-lime">95 kg</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-ink-700 px-4 py-3">
              <span>Deadlift</span>
              <span className="font-mono text-lime">120 kg</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 pb-16 sm:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <article
              key={feature.title}
              className="rounded-3xl border border-line bg-ink-800 p-5"
            >
              <Icon className="mb-4 h-6 w-6 text-lime" />
              <h2 className="text-lg font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-mute">{feature.body}</p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
