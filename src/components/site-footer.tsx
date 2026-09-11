import Link from "next/link";
import { BarbellIcon } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="mt-16 w-full border-t border-line bg-ink-800/50">
      <div className="flex w-full flex-col gap-10 px-5 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-16">
        <div>
          <Link href="/" className="flex items-center gap-3 text-lime">
            <BarbellIcon className="h-7 w-7" />
            <span className="text-lg font-semibold tracking-[0.2em] uppercase">
              Forge
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-mute">
            Log every set. Watch the PRs stack. A workout tracker built for the
            gym floor.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
          <Link href="/" className="hover:text-lime">
            Home
          </Link>
          <Link href="/login" className="hover:text-lime">
            Log in
          </Link>
          <Link href="/signup" className="hover:text-lime">
            Sign up
          </Link>
          <Link href="/#faq" className="hover:text-lime">
            FAQ
          </Link>
        </nav>
      </div>
      <div className="w-full border-t border-line">
        <p className="px-5 py-4 text-center text-xs text-mute sm:px-8 sm:text-left">
          © {new Date().getFullYear()} Forge. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
