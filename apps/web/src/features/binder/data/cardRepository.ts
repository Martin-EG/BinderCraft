import { cardSchema } from '@bindercraft/contracts';
import type { Card } from '@bindercraft/domain';

import type { CardRepository } from '../types/repository';
import { sampleCards } from './sampleCards';

const STORAGE_KEY = 'bindercraft:cards';

export const createCardRepository = (getStorage: () => Storage): CardRepository => {
  const readStored = (): Card[] => {
    const records: unknown = JSON.parse(getStorage().getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(records)) throw new Error('Stored cards are invalid');
    return records.map((record) => cardSchema.parse(record));
  };

  return {
    list: async () => [...readStored().toReversed(), ...sampleCards],
    save: async (card) => {
      const saved = cardSchema.parse(card);
      getStorage().setItem(STORAGE_KEY, JSON.stringify([...readStored(), saved]));
      return saved;
    },
  };
};

export const cardRepository = createCardRepository(() => window.localStorage);
