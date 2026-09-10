import { BottomNav } from "@/components/bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { TrackerProvider } from "@/lib/tracker-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TrackerProvider>
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
        <main className="flex-1 px-5 pt-6">{children}</main>
        <div className="pb-28">
          <SiteFooter />
        </div>
        <BottomNav />
      </div>
    </TrackerProvider>
  );
}
