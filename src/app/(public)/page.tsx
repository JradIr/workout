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
    body: "Home is today’s table. Start workout to record sets, or mark the day done if you already trained.",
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
    a: "If the day is already on your week plan, tap Mark done. Rest days don't break your streak.",
  },
  {
    q: "Can I change the lifts?",
    a: "Tap a day on Home or Schedule. Add, remove, or reorder exercises. Start workout loads your list, not a hardcoded template.",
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
            Your week. Your lifts. Today’s table is the gym screen.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-mute sm:text-lg">
            Forge is a gym tracker with a glanceable week and a fat set table for
            today. Pick a plan, then start the session from Home.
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
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-mute">Today</p>
              <p className="mt-1 text-2xl font-semibold">Push</p>
            </div>
            <span className="rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink-950">
              Start workout
            </span>
          </div>
          <table className="mt-4 w-full text-left text-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-wide text-mute">
                <th className="pb-2 font-medium">Exercise</th>
                <th className="pb-2 font-medium">Sets</th>
                <th className="pb-2 font-medium">Last</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Bench Press", "4", "60×6"],
                ["OH Press", "3", "40×8"],
                ["Laterals", "3", "10×12"],
              ].map(([name, sets, last]) => (
                <tr key={name} className="border-t border-line">
                  <td className="py-2.5 pr-3 font-medium">{name}</td>
                  <td className="py-2.5 font-mono text-mute">{sets}</td>
                  <td className="py-2.5 font-mono text-lime">{last}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 divide-y divide-line border-t border-line">
            {[
              ["Mon 11", "Push", "Done"],
              ["Tue 12", "Pull", "—"],
              ["Wed 13", "Rest", "Rest"],
            ].map(([day, plan, status]) => (
              <div
                key={day}
                className="grid grid-cols-[5rem_1fr_3rem] items-baseline gap-2 py-2 text-sm"
              >
                <span className="font-semibold">{day}</span>
                <span className={plan === "Rest" ? "text-mute" : "font-medium"}>
                  {plan}
                </span>
                <span
                  className={`text-right ${
                    status === "Done" ? "text-lime" : "text-mute"
                  }`}
                >
                  {status}
                </span>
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
            title: "Start or skip",
            body: "Check off sets, or mark the session done without numbers if you already trained.",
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
