import type { SupabaseClient } from '@supabase/supabase-js';

import { cardSchema } from '@bindercraft/contracts';

import type { CardRepository } from '../types/repository';
import { sampleCards } from './sampleCards';

const CARD_COLUMNS =
  'id, name, setName:set_name, collectorNumber:collector_number' as const;

export const createCloudCardRepository = (
  getClient: () => SupabaseClient,
): CardRepository => ({
  list: async () => {
    const { data, error } = await getClient()
      .from('user_cards')
      .select(CARD_COLUMNS)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return [...data.map((row) => cardSchema.parse(row)), ...sampleCards];
  },
  save: async (card) => {
    const saved = cardSchema.parse(card);
    const { error } = await getClient().from('user_cards').insert({
      id: saved.id,
      name: saved.name,
      set_name: saved.setName,
      collector_number: saved.collectorNumber,
    });
    if (error) throw error;
    return saved;
  },
});
