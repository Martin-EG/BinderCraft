import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import type { AccountRepository } from '../types/account';

const usageSchema = z.object({ limit: z.number(), used: z.number() });
const accountUsageSchema = z.object({
  binders: usageSchema,
  cards: usageSchema,
  storageBytes: usageSchema,
});

export const createAccountRepository = (
  getClient: () => SupabaseClient,
): AccountRepository => ({
  getEmail: async () => {
    const { data, error } = await getClient().auth.getSession();
    if (error) throw error;
    return data.session?.user.email ?? null;
  },
  getUsage: async () => {
    const { data, error } = await getClient().rpc('get_account_usage');
    if (error) throw error;
    return accountUsageSchema.parse(data);
  },
  remove: async () => {
    const { error } = await getClient().rpc('delete_account');
    if (error) throw error;
  },
});
