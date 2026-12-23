import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';
import { cardRepository } from '@features/cards/data/cardRepository';

import { createCloudBinderRepository } from './createCloudBinderRepository';
import { withPickedCards } from './withPickedCards';

export const binderRepository = withPickedCards(
  createCloudBinderRepository(getSupabaseClient),
  cardRepository,
);
