import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { BarbellIcon } from "@/components/icons";
import Link from "next/link";

export default function SignupPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-5 py-10">
      <Link href="/" className="mb-8 flex items-center gap-2 text-lime">
        <BarbellIcon className="h-5 w-5" />
        <span className="text-sm font-semibold tracking-[0.2em] uppercase">
          Forge
        </span>
      </Link>
      <h1 className="mb-2 text-3xl font-semibold">Create your log</h1>
      <p className="mb-8 text-sm text-mute">
        Email and password, or Continue with Google. Demo mode works without keys.
      </p>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </div>
  );
}
