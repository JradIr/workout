import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { BarbellIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 py-10">
      <div className="flex flex-1 flex-col justify-center">
        <Link href="/" className="mb-8 flex items-center gap-2 text-lime">
          <BarbellIcon className="h-5 w-5" />
          <span className="text-sm font-semibold tracking-[0.2em] uppercase">
            Forge
          </span>
        </Link>
        <h1 className="mb-2 text-3xl font-semibold">Welcome back</h1>
        <p className="mb-8 text-sm text-mute">
          Log in with email and password, or continue with Google.
        </p>
        <Suspense>
          <AuthForm mode="login" />
        </Suspense>
      </div>
      <SiteFooter />
    </div>
  );
}
