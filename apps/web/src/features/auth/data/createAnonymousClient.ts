import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@supabase/supabase-js';

import { getSupabaseConfig } from './getSupabaseConfig';

export const createAnonymousClient = (
  headers: Readonly<Record<string, string>> = {},
): SupabaseClient => {
  const { publishableKey, url } = getSupabaseConfig();
  return createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { ...headers } },
  });
};
