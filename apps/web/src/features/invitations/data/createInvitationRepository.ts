import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import type { InvitationRepository } from '../types/invitation';

const invitationsSchema = z.array(
  z.object({ code: z.string(), maxUses: z.number(), useCount: z.number() }),
);

export const createInvitationRepository = (
  getClient: () => SupabaseClient,
): InvitationRepository => ({
  canInvite: async () => {
    const { data, error } = await getClient().from('inviters').select('user_id');
    if (error) throw error;
    return data.length > 0;
  },
  create: async () => {
    const { error } = await getClient().rpc('create_invitation');
    if (error) throw error;
  },
  list: async () => {
    const { data, error } = await getClient()
      .from('invitations')
      .select('code, maxUses:max_uses, useCount:use_count')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return invitationsSchema.parse(data);
  },
  remove: async (code) => {
    const { error } = await getClient().from('invitations').delete().eq('code', code);
    if (error) throw error;
  },
});
