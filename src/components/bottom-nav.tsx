"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartIcon,
  HistoryIcon,
  HomeIcon,
  PlusIcon,
  UserIcon,
} from "@/components/icons";
import { todayLogHref } from "@/lib/schedule";

export function BottomNav() {
  const pathname = usePathname();
  const links = [
    { href: "/dashboard", label: "Home", icon: HomeIcon },
    { href: "/history", label: "History", icon: HistoryIcon },
    { href: todayLogHref(), label: "Start", icon: PlusIcon, primary: true },
    { href: "/progress", label: "Progress", icon: ChartIcon },
    { href: "/profile", label: "You", icon: UserIcon },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink-900/90 backdrop-blur-md">
      <div className="mx-auto grid max-w-lg grid-cols-5 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {links.map((link) => {
          const pathOnly = link.href.split("?")[0];
          const active =
            pathname === pathOnly || pathname.startsWith(`${pathOnly}/`);
          const Icon = link.icon;

          if (link.primary) {
            return (
              <Link
                key={link.href}
                href={link.href}
                className="flex flex-col items-center gap-1 text-[11px] font-medium text-ink-100"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink-950 shadow-[0_0_24px_rgba(212,255,74,0.35)]">
                  <Icon className="h-6 w-6" />
                </span>
                {link.label}
              </Link>
            );
          }

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-1 py-1 text-[11px] font-medium ${
                active ? "text-lime" : "text-mute"
              }`}
            >
              <Icon className="h-6 w-6" />
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
