import { AppNavbar } from "@/components/app-navbar";
import { BottomNav } from "@/components/bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { TrackerProvider } from "@/lib/tracker-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TrackerProvider>
      <div className="flex min-h-dvh flex-col">
        <div className="hidden md:block">
          <AppNavbar />
        </div>
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col md:max-w-5xl">
          <main className="flex-1 px-5 pt-6 md:pt-8">{children}</main>
        </div>
        <div className="w-full pb-28 md:pb-0">
          <SiteFooter />
        </div>
        <div className="md:hidden">
          <BottomNav />
        </div>
      </div>
    </TrackerProvider>
  );
}
