import { cardSchema } from '@bindercraft/contracts';
import type { Card } from '@bindercraft/domain';

import type { CardRepository } from '../types/repository';
import { sampleCards } from './sampleCards';

const STORAGE_KEY = 'bindercraft:cards';

export const createLocalCardRepository = (getStorage: () => Storage): CardRepository => {
  const readStored = (): Card[] => {
    const records: unknown = JSON.parse(getStorage().getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(records)) throw new Error('Stored cards are invalid');
    return records.map((record) => cardSchema.parse(record));
  };
  const write = (cards: readonly Card[]) =>
    getStorage().setItem(STORAGE_KEY, JSON.stringify(cards));

  return {
    list: async () => [...readStored().toReversed(), ...sampleCards],
    save: async (card) => {
      const saved = cardSchema.parse(card);
      const others = readStored().filter(({ id }) => id !== saved.id);
      write([...others, saved]);
      return saved;
    },
    remove: async (id) => write(readStored().filter((card) => card.id !== id)),
    update: async (card) => {
      const updated = cardSchema.parse(card);
      write(readStored().map((stored) => (stored.id === updated.id ? updated : stored)));
      return updated;
    },
  };
};
