import type { SupabaseClient } from '@supabase/supabase-js';

import type { ModerationRepository } from '../types/moderation';
import { moderationSchema } from './moderationSchema';

export const createModerationRepository = (
  getClient: () => SupabaseClient,
): ModerationRepository => ({
  decide: async ({ binderId, decision }) => {
    const { error } = await getClient().rpc('moderate_binder', {
      decision,
      target_binder_id: binderId,
    });
    if (error) throw error;
  },
  isAdmin: async () => {
    const { data, error } = await getClient().rpc('is_admin');
    if (error) throw error;
    return data === true;
  },
  readQueue: async () => {
    const { data, error } = await getClient().rpc('get_moderation_queue');
    if (error) throw error;
    return moderationSchema.parse(data);
  },
});
