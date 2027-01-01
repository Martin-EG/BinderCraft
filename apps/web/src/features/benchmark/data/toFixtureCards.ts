import type { CardSource } from '@features/cards/types/source';

import type { BenchmarkFixture } from '../types/benchmark';

export const toFixtureCards = ({ cards, pictures }: BenchmarkFixture): CardSource => ({
  loadCards: async () => [...cards],
  loadPhotoUrls: async () => pictures,
});
