import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import type { ShareRepository } from '../types/share';
import { shareTokenSchema } from './shareTokenSchema';

const statusRowsSchema = z.array(
  z.object({ blockedAt: z.string().nullable(), isActive: z.boolean() }),
);

export const createShareRepository = (
  getClient: () => SupabaseClient,
): ShareRepository => ({
  createToken: async (binderId) => {
    const { data, error } = await getClient().rpc('share_binder', {
      target_binder_id: binderId,
    });
    if (error) throw error;
    return shareTokenSchema.parse(data);
  },
  getStatus: async (binderId) => {
    const { data, error } = await getClient()
      .from('binder_shares')
      .select('blockedAt:blocked_at, isActive:is_active')
      .eq('binder_id', binderId);
    if (error) throw error;
    const [share] = statusRowsSchema.parse(data);
    if (!share) return 'none';
    if (share.blockedAt) return 'blocked';
    return share.isActive ? 'on' : 'off';
  },
  setActive: async (binderId, isActive) => {
    const { error } = await getClient()
      .from('binder_shares')
      .update({ is_active: isActive })
      .eq('binder_id', binderId)
      .select('binder_id')
      .single();
    if (error) throw error;
  },
});
