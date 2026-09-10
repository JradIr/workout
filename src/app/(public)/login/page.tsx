import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
      <h1 className="mb-2 text-3xl font-semibold">Welcome back</h1>
      <p className="mb-8 text-sm text-mute">
        Log in with email and password, or continue with Google.
      </p>
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
