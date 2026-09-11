import Link from "next/link";
import { ChartIcon, HistoryIcon, PlusIcon } from "@/components/icons";

const steps = [
  {
    n: "01",
    title: "Pick a split",
    body: "Push/Pull/Legs, upper/lower, full body, or bro. Then edit the lifts on each day.",
  },
  {
    n: "02",
    title: "Train",
    body: "Tap the day, log sets, or tap I did it if you already know the session.",
  },
  {
    n: "03",
    title: "Watch numbers",
    body: "Last weights prefill next time. PRs and bodyweight live on Progress.",
  },
];

const faqs = [
  {
    q: "Is Forge free?",
    a: "Yes. Sign up with email or Google and use it on your phone.",
  },
  {
    q: "Can I use Google login?",
    a: "Yes. Continue with Google on the login page. You can also use email and a password.",
  },
  {
    q: "Do I need an account?",
    a: "Yes. Workouts and your week plan are saved to your account, not a demo on this device.",
  },
  {
    q: "Does it work at the gym?",
    a: "It's built for a phone. Bottom nav, big set inputs, and last session weights already filled in.",
  },
  {
    q: "Can I skip logging sets?",
    a: "If the day is already on your schedule, tap I did it. Rest days don't break your streak.",
  },
  {
    q: "Can I change the lifts?",
    a: "Tap a day on Schedule. Add, remove, or reorder exercises. Log sets loads your list, not a hardcoded template.",
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="reveal grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-mute">
            Workout tracker
          </p>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Your week. Your lifts. Log the sets when you want.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-mute sm:text-lg">
            Forge is a gym tracker with a real weekly plan. Edit Push, Pull, or
            whatever you actually train — then mark the day done or log the numbers.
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
          <p className="text-xs uppercase tracking-wide text-mute">Home</p>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="font-mono text-4xl font-semibold text-lime">4</p>
              <p className="text-sm text-mute">day streak</p>
            </div>
            <p className="rounded-full bg-lime/15 px-3 py-1 text-xs font-medium text-lime">
              Push · done
            </p>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-1.5 text-center">
            {[
              ["Mon", "Push", "Done"],
              ["Tue", "Pull", "Done"],
              ["Wed", "Legs", "Done"],
              ["Thu", "Rest", "Rest"],
              ["Fri", "Push", "Done"],
              ["Sat", "Pull", ""],
              ["Sun", "Rest", "Rest"],
            ].map(([day, title, state]) => (
              <div key={day} className="rounded-2xl bg-ink-700 px-1 py-2">
                <p className="text-[10px] uppercase tracking-wide text-mute">{day}</p>
                <p
                  className={`mt-1 text-[11px] font-semibold ${
                    title === "Rest" ? "text-mute" : "text-white"
                  }`}
                >
                  {title}
                </p>
                <p className="mt-1 text-[10px] text-mute">{state || "5"}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="reveal pb-12">
        <h2 className="mb-5 text-2xl font-semibold">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <article key={step.n} className="rounded-3xl border border-line bg-ink-800 p-5">
              <p className="font-mono text-sm text-lime">{step.n}</p>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-mute">{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="reveal grid gap-4 pb-12 sm:grid-cols-3">
        {[
          {
            title: "Editable routines",
            body: "Tap a day, change the lifts, sets, and reps. That's what you log next time.",
            icon: HistoryIcon,
          },
          {
            title: "Log or skip",
            body: "Check off sets, or mark the session done without logging if you already trained.",
            icon: PlusIcon,
          },
          {
            title: "PRs and bodyweight",
            body: "Lift charts plus a simple bodyweight log on Progress.",
            icon: ChartIcon,
          },
        ].map((feature) => {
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

      <section id="faq" className="reveal pb-10">
        <h2 className="mb-5 text-2xl font-semibold">FAQ</h2>
        <div className="space-y-3">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="rounded-3xl border border-line bg-ink-800 px-5 py-4"
            >
              <summary className="cursor-pointer font-medium">{item.q}</summary>
              <p className="mt-2 text-sm leading-6 text-mute">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="reveal mb-16 rounded-3xl border border-line bg-ink-800 p-5">
        <h2 className="text-lg font-semibold">Feedback</h2>
        <p className="mt-2 text-sm leading-6 text-mute">
          Something off at the gym? Draft a note and send it from your mail app.
        </p>
        <a
          href="mailto:?subject=Forge%20feedback"
          className="mt-4 inline-flex text-sm font-medium text-lime"
        >
          Draft feedback email
        </a>
      </section>
    </div>
  );
}
