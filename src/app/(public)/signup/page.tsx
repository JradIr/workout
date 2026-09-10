import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
      <h1 className="mb-2 text-3xl font-semibold">Create your log</h1>
      <p className="mb-8 text-sm text-mute">
        Sign up with email, or continue with Google.
      </p>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </div>
  );
}
