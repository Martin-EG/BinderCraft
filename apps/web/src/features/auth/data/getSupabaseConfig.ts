interface SupabaseConfig {
  readonly publishableKey: string;
  readonly url: string;
}

export const getSupabaseConfig = (): SupabaseConfig => {
  // Next.js only inlines public variables that are read by their full name.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error('Supabase is not configured. Copy .env.example to .env.local.');
  }
  return { publishableKey, url };
};
