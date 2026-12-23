import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@supabase/supabase-js';

import { getSupabaseConfig } from '@features/auth/data/getSupabaseConfig';

export const createVisitorClient = (token: string): SupabaseClient => {
  const { publishableKey, url } = getSupabaseConfig();
  return createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { 'x-share-token': token } },
  });
};
