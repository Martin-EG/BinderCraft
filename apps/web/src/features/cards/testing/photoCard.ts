import type { Card } from '@bindercraft/domain';

export const photoCard = {
  id: 'photo-card',
  name: 'Snapshot',
  setName: '',
  collectorNumber: '7',
  game: 'Pokémon',
  photo: {
    assetId: 'photo-asset',
    framing: { zoom: 150, horizontal: 40, vertical: 60 },
  },
} as const satisfies Card;
