import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

import { getSupabaseConfig } from './getSupabaseConfig';

export const getSupabaseClient = (): SupabaseClient => {
  const { publishableKey, url } = getSupabaseConfig();
  return createBrowserClient(url, publishableKey);
};
