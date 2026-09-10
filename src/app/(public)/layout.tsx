import { PublicNavbar } from "@/components/public-navbar";
import { SiteFooter } from "@/components/site-footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicNavbar />
      <div className="mx-auto w-full max-w-5xl flex-1 px-5">{children}</div>
      <SiteFooter />
    </div>
  );
}
