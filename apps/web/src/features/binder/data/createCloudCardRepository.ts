import type { SupabaseClient } from '@supabase/supabase-js';

import { cardSchema } from '@bindercraft/contracts';

import type { CardRepository } from '../types/repository';
import { sampleCards } from './sampleCards';
import { toCatalogReference } from './toCatalogReference';

const CARD_COLUMNS =
  'id, name, setName:set_name, collectorNumber:collector_number, catalogProvider:catalog_provider, catalogCardId:catalog_card_id, catalogLanguage:catalog_language, catalogImageUrl:catalog_image_url' as const;

export const createCloudCardRepository = (
  getClient: () => SupabaseClient,
): CardRepository => ({
  list: async () => {
    const { data, error } = await getClient()
      .from('user_cards')
      .select(CARD_COLUMNS)
      .order('created_at', { ascending: false });
    if (error) throw error;
    const cards = data.map((row) =>
      cardSchema.parse({ ...row, catalog: toCatalogReference(row) }),
    );
    return [...cards, ...sampleCards];
  },
  save: async (card) => {
    const saved = cardSchema.parse(card);
    const row = {
      id: saved.id,
      name: saved.name,
      set_name: saved.setName,
      collector_number: saved.collectorNumber,
      catalog_provider: saved.catalog?.provider ?? null,
      catalog_card_id: saved.catalog?.cardId ?? null,
      catalog_language: saved.catalog?.language ?? null,
      catalog_image_url: saved.catalog?.imageUrl ?? null,
    };
    const { error } = await getClient()
      .from('user_cards')
      .upsert(row, { ignoreDuplicates: true, onConflict: 'id' });
    if (error) throw error;
    return saved;
  },
});
