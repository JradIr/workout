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
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5">
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </div>
    </div>
  );
}
