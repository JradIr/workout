import Link from "next/link";
import { BarbellIcon } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-line py-5 text-mute">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-lime">
          <BarbellIcon className="h-4 w-4" />
          <span className="text-xs font-semibold tracking-[0.18em] uppercase">
            Forge
          </span>
        </div>
        <p className="text-xs">
          © {new Date().getFullYear()} Forge. Log lifts. Track PRs.
        </p>
        <nav className="flex gap-4 text-xs">
          <Link href="/login" className="hover:text-lime">
            Log in
          </Link>
          <Link href="/signup" className="hover:text-lime">
            Sign up
          </Link>
          <Link href="/dashboard" className="hover:text-lime">
            Home
          </Link>
        </nav>
      </div>
    </footer>
  );
}
