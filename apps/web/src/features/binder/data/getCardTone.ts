import type { CardTone } from '../types/cardTone';

const tones: readonly CardTone[] = ['aqua', 'coral', 'lilac', 'lime', 'sky'];

export const getCardTone = (cardId: string): CardTone => {
  const checksum = [...cardId].reduce(
    (total, character) => total + (character.codePointAt(0) ?? 0),
    0,
  );
  return tones[checksum % tones.length] ?? 'sky';
};
