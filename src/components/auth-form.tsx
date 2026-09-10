"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!configured) {
      router.push("/dashboard");
      return;
    }

    setPending(true);
    const supabase = createClient();

    if (mode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName || email.split("@")[0] },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      setPending(false);
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      setMessage("Check your email to confirm, or go to login if confirmation is off.");
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setPending(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {mode === "signup" ? (
        <label className="block">
          <span className="mb-1.5 block text-sm text-mute">Name</span>
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="field"
            placeholder="Arjune"
            autoComplete="name"
          />
        </label>
      ) : null}

      <label className="block">
        <span className="mb-1.5 block text-sm text-mute">Email</span>
        <input
          type="email"
          required={configured}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field"
          placeholder="you@email.com"
          autoComplete="email"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm text-mute">Password</span>
        <input
          type="password"
          required={configured}
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field"
          placeholder="At least 6 characters"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />
      </label>

      {error ? (
        <p className="rounded-2xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
      ) : null}
      {message ? (
        <p className="rounded-2xl bg-lime/10 px-3 py-2 text-sm text-lime">{message}</p>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending
          ? "Working..."
          : configured
            ? mode === "signup"
              ? "Create account"
              : "Log in"
            : "Continue in demo mode"}
      </button>

      <p className="text-center text-sm text-mute">
        {mode === "signup" ? (
          <>
            Already training here?{" "}
            <Link href="/login" className="text-lime">
              Log in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className="text-lime">
              Create an account
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
