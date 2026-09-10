import { BottomNav } from "@/components/bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { TrackerProvider } from "@/lib/tracker-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TrackerProvider>
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
        <main className="flex-1 px-5 pb-28 pt-6">
          {children}
          <SiteFooter />
        </main>
        <BottomNav />
      </div>
    </TrackerProvider>
  );
}
