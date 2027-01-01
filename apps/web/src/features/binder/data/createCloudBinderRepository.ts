import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { RevisionConflictError } from '@bindercraft/shared/saving';

import type { BinderRepository } from '../types/repository';
import { toBinder } from './toBinder';

const CONFLICT_CODE = 'PT409';

const BINDER_COLUMNS = `
  id, name, revision,
  templateKey:template_key,
  templateVersion:template_version,
  coverCardId:cover_card_id,
  coverColor:cover_color,
  hasCoverTitle:has_cover_title,
  leaves:binder_leaves (
    id,
    sortOrder:sort_order,
    faces:page_faces (
      id, side,
      placements:pocket_placements (
        id,
        row:row_index,
        column:column_index,
        userCardId:user_card_id,
        sampleCardKey:sample_card_key
      )
    )
  )
`;

export const createCloudBinderRepository = (
  getClient: () => SupabaseClient,
): BinderRepository => ({
  list: async () => {
    const { data, error } = await getClient()
      .from('binders')
      .select(BINDER_COLUMNS)
      .eq('leaves.faces.is_current', true)
      .order('name');
    if (error) throw error;
    return data.map(toBinder);
  },
  get: async (id) => {
    if (!z.uuid().safeParse(id).success) return null;
    const { data, error } = await getClient()
      .from('binders')
      .select(BINDER_COLUMNS)
      .eq('leaves.faces.is_current', true)
      .eq('id', id);
    if (error) throw error;
    const [row] = data;
    return row ? toBinder(row) : null;
  },
  save: async (binder) => {
    const { data, error } = await getClient().rpc('save_binder', { document: binder });
    if (error?.code === CONFLICT_CODE) throw new RevisionConflictError();
    if (error) throw error;
    return { ...binder, revision: z.number().int().positive().parse(data) };
  },
  remove: async (id) => {
    const { error } = await getClient().from('binders').delete().eq('id', id);
    if (error) throw error;
  },
});
