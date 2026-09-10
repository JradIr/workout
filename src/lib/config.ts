export function isAnonKey(key: string | undefined) {
  if (!key) return false;
  if (key === "your-anon-key") return false;
  if (key.startsWith("http")) return false;
  return key.startsWith("eyJ") || key.startsWith("sb_publishable_");
}

export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url?.startsWith("https://") &&
      url.includes(".supabase.co") &&
      !url.includes("your-project") &&
      isAnonKey(key),
  );
}
