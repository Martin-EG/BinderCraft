import { cardRepository } from '../data/cardRepository';
import { sampleCards } from '../data/sampleCards';

export const saveSampleCards = async (): Promise<void> => {
  for (const card of sampleCards.toReversed()) await cardRepository.save(card);
};
