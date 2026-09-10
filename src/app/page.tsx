import Link from "next/link";
import { redirect } from "next/navigation";
import { BarbellIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect("/dashboard");
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 py-8">
      <div className="flex flex-1 flex-col justify-between">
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
            Sign in with Google or email, then log lifts and track PRs from your phone.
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
      <SiteFooter />
    </div>
  );
}
