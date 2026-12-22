import type { SupabaseClient } from '@supabase/supabase-js';

import { cardSchema } from '@bindercraft/contracts';

import type { CardRepository } from '../types/repository';
import { CardInUseError } from './CardInUseError';
import { sampleCards } from './sampleCards';
import { toCardDetailsRow } from './toCardDetailsRow';
import { toCardPhoto } from './toCardPhoto';
import { toCatalogReference } from './toCatalogReference';

const CARD_COLUMNS =
  'id, name, setName:set_name, collectorNumber:collector_number, catalogProvider:catalog_provider, catalogCardId:catalog_card_id, catalogLanguage:catalog_language, catalogImageUrl:catalog_image_url, game, photoAssetId:photo_asset_id, photoZoom:photo_zoom, photoHorizontal:photo_horizontal, photoVertical:photo_vertical' as const;

const FOREIGN_KEY_VIOLATION = '23503';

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
      cardSchema.parse({
        ...row,
        catalog: toCatalogReference(row),
        photo: toCardPhoto(row),
      }),
    );
    return [...cards, ...sampleCards];
  },
  remove: async (id) => {
    const { error } = await getClient().from('user_cards').delete().eq('id', id);
    if (error?.code === FOREIGN_KEY_VIOLATION) throw new CardInUseError();
    if (error) throw error;
  },
  save: async (card) => {
    const saved = cardSchema.parse(card);
    const row = {
      id: saved.id,
      ...toCardDetailsRow(saved),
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
  update: async (card) => {
    const updated = cardSchema.parse(card);
    const { error } = await getClient()
      .from('user_cards')
      .update(toCardDetailsRow(updated))
      .eq('id', updated.id)
      .select('id')
      .single();
    if (error) throw error;
    return updated;
  },
});
