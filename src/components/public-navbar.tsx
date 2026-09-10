"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarbellIcon } from "@/components/icons";

const links = [
  { href: "/", label: "Home" },
  { href: "/login", label: "Log in" },
  { href: "/signup", label: "Sign up" },
];

export function PublicNavbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink-900/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 text-lime">
          <BarbellIcon className="h-6 w-6" />
          <span className="text-sm font-semibold tracking-[0.2em] uppercase">
            Forge
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            const isSignup = link.href === "/signup";

            if (isSignup) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="ml-1 rounded-full bg-lime px-3 py-2 text-sm font-semibold text-ink-950 sm:px-4"
                >
                  {link.label}
                </Link>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-2 text-sm font-medium sm:px-4 ${
                  active ? "text-lime" : "text-mute hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
