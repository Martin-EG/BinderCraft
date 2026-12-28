import type { SupabaseClient } from '@supabase/supabase-js';

import type { AccountRepository } from '../types/account';

export const createAccountRepository = (
  getClient: () => SupabaseClient,
): AccountRepository => ({
  getEmail: async () => {
    const { data, error } = await getClient().auth.getSession();
    if (error) throw error;
    return data.session?.user.email ?? null;
  },
  remove: async () => {
    const { error } = await getClient().rpc('delete_account');
    if (error) throw error;
  },
});
