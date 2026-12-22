import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import type { BinderArchive } from '../types/repository';

const rowsSchema = z.array(z.object({ id: z.string() }));

export const createBinderArchive = (getClient: () => SupabaseClient): BinderArchive => ({
  listIds: async () => {
    const { data, error } = await getClient()
      .from('binders')
      .select('id')
      .not('archived_at', 'is', null);
    if (error) throw error;
    return rowsSchema.parse(data).map(({ id }) => id);
  },
  setArchived: async (id, isArchived) => {
    const { error } = await getClient()
      .from('binders')
      .update({ archived_at: isArchived ? new Date().toISOString() : null })
      .eq('id', id);
    if (error) throw error;
  },
});
