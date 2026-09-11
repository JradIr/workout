"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarbellIcon } from "@/components/icons";
import { todayLogHref } from "@/lib/schedule";
import { useTracker } from "@/lib/tracker-context";

const links = [
  { href: "/dashboard", label: "Home" },
  { href: "/schedule", label: "Schedule" },
  { href: "/history", label: "History" },
  { href: "/progress", label: "Progress" },
];

export function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, email, signOut } = useTracker();
  const name = profile?.display_name || email?.split("@")[0] || "Profile";
  const initial = name.trim().charAt(0).toUpperCase() || "U";

  async function onSignOut() {
    await signOut();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink-900/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-5">
        <Link href="/dashboard" className="flex shrink-0 items-center gap-2 text-lime">
          <BarbellIcon className="h-6 w-6" />
          <span className="text-sm font-semibold tracking-[0.2em] uppercase">
            Forge
          </span>
        </Link>

        <nav className="flex flex-1 items-center justify-center gap-1">
          {links.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  active ? "text-lime" : "text-mute hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="group relative shrink-0">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-700 text-sm font-semibold text-lime hover:ring-2 hover:ring-lime"
            aria-haspopup="menu"
            aria-label="Account menu"
          >
            {initial}
          </button>

          <div className="invisible absolute right-0 z-40 w-56 origin-top-right pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
            <div className="rounded-2xl border border-line bg-ink-800 p-2 shadow-xl">
              <div className="border-b border-line px-3 py-3">
                <p className="truncate text-sm font-medium text-white">{name}</p>
                <p className="truncate text-xs text-mute">{email ?? "Signed in"}</p>
              </div>
              <Link
                href="/profile"
                className="mt-1 block rounded-xl px-3 py-2 text-sm text-mute hover:bg-ink-700 hover:text-white"
              >
                Profile
              </Link>
              <Link
                href="/schedule"
                className="block rounded-xl px-3 py-2 text-sm text-mute hover:bg-ink-700 hover:text-white"
              >
                Week plan
              </Link>
              <Link
                href={todayLogHref()}
                className="block rounded-xl px-3 py-2 text-sm text-mute hover:bg-ink-700 hover:text-white"
              >
                Start workout
              </Link>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm text-danger hover:bg-ink-700"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
