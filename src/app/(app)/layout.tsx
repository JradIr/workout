import { AppNavbar } from "@/components/app-navbar";
import { BottomNav } from "@/components/bottom-nav";
import { HideOnOnboarding } from "@/components/hide-on-onboarding";
import { OnboardingGate } from "@/components/onboarding-gate";
import { PwaRegister } from "@/components/pwa-register";
import { SiteFooter } from "@/components/site-footer";
import { TrackerProvider } from "@/lib/tracker-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TrackerProvider>
      <OnboardingGate>
        <div className="flex min-h-dvh flex-col">
          <HideOnOnboarding>
            <div className="hidden md:block">
              <AppNavbar />
            </div>
          </HideOnOnboarding>
          <div className="mx-auto flex w-full max-w-lg flex-1 flex-col md:max-w-5xl">
            <main className="flex-1 px-5 pt-6 md:pt-8">{children}</main>
          </div>
          <HideOnOnboarding>
            <div className="w-full pb-28 md:pb-0">
              <SiteFooter />
            </div>
          </HideOnOnboarding>
          <HideOnOnboarding>
            <div className="md:hidden">
              <BottomNav />
            </div>
          </HideOnOnboarding>
        </div>
        <PwaRegister />
      </OnboardingGate>
    </TrackerProvider>
  );
}
