import Link from "next/link";
import { BarbellIcon } from "@/components/icons";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function HomePage() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect("/dashboard");
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-between px-5 py-8">
      <div className="flex items-center gap-2 text-lime">
        <BarbellIcon className="h-6 w-6" />
        <span className="text-sm font-semibold tracking-[0.2em] uppercase">
          Forge
        </span>
      </div>

      <div>
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-mute">
          Workout tracker
        </p>
        <h1 className="max-w-sm text-5xl font-semibold leading-[1.05] tracking-tight">
          Log every set. Watch the PRs stack.
        </h1>
        <p className="mt-5 max-w-md text-base leading-7 text-mute">
          Built for the gym floor: quick logging, history, and progress charts.
          Works in demo mode now, then plug in Supabase when you want real accounts.
        </p>
      </div>

      <div className="space-y-3">
        <Link href="/signup" className="btn-primary block w-full">
          Get started
        </Link>
        <Link
          href="/login"
          className="block w-full rounded-2xl border border-line py-3 text-center font-medium"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
