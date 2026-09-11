"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { GoogleIcon } from "@/components/icons";
import { isSupabaseConfigured } from "@/lib/config";
import { safeNextPath } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/client";

function friendlyAuthError(raw: string) {
  const text = decodeURIComponent(raw.replace(/\+/g, " "));
  if (/unable to exchange external code/i.test(text)) {
    return "Google signed you in, but Supabase could not finish the token exchange. In Google Cloud, Authorized redirect URI must be https://uexppshrahzeijdolimk.supabase.co/auth/v1/callback (not localhost). Then paste the same Web client ID and Client Secret into Supabase → Authentication → Google and save.";
  }
  return text;
}

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const configured = isSupabaseConfigured();
  const next = safeNextPath(searchParams.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(() => {
    const description = searchParams.get("error_description");
    if (description) {
      return friendlyAuthError(description);
    }
    if (searchParams.get("error") === "auth") {
      return "Google sign-in didn't finish. Try Continue with Google again.";
    }
    if (!configured) {
      return "NEXT_PUBLIC_SUPABASE_ANON_KEY is not a real anon key yet. In API settings copy the JWT (starts with eyJ) or sb_publishable_ key, not the REST URL.";
    }
    return null;
  });
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!configured) {
      setError("NEXT_PUBLIC_SUPABASE_ANON_KEY is not a real anon key yet. In API settings copy the JWT (starts with eyJ), not the REST URL.");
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
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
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
    router.push(next);
    router.refresh();
  }

  async function signInWithGoogle() {
    setError(null);
    setMessage(null);
    if (!configured) {
      setError("NEXT_PUBLIC_SUPABASE_ANON_KEY is not a real anon key yet. In API settings copy the JWT (starts with eyJ), not the REST URL.");
      return;
    }

    setPending(true);
    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });

    if (oauthError) {
      setPending(false);
      setError(oauthError.message);
    }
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
          required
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
          required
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
        {pending ? "Working..." : mode === "signup" ? "Create account" : "Log in"}
      </button>

      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-mute">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        disabled={pending}
        onClick={() => void signInWithGoogle()}
        className="btn-google"
      >
        <GoogleIcon className="h-5 w-5" />
        Continue with Google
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
