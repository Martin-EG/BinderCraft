import { sampleCards } from './sampleCards';

export const isSampleCard = (cardId: string): boolean =>
  sampleCards.some(({ id }) => id === cardId);
