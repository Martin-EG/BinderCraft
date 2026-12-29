import { describe, expect, it } from 'vitest';

import { en } from '@i18n/en';

import { describeConflict } from './describeConflict';

const command = { type: 'movePlacements', moves: [], swap: true } as const;
const cards = { incomingCardId: 'a', currentCardId: 'b', command };
const getCardName = (cardId: string) => cardId.toUpperCase();

describe('describeConflict', () => {
  it('names the cards that are replaced or swapped', () => {
    expect(describeConflict(en, { kind: 'replace', ...cards }, getCardName)).toEqual({
      confirm: 'Replace',
      description: 'A will take the pocket that holds B.',
      title: 'Replace this card?',
    });
    expect(describeConflict(en, { kind: 'swap', ...cards }, getCardName)).toEqual({
      confirm: 'Swap',
      description: 'A and B will trade pockets.',
      title: 'Swap these cards?',
    });
  });

  it('counts the cards of a group', () => {
    const conflict = {
      kind: 'group',
      command,
      displacedCount: 1,
      movedCount: 3,
    } as const;
    expect(describeConflict(en, conflict, getCardName)).toEqual({
      confirm: 'Swap',
      description:
        'You are moving 3 cards. 1 card already there will take a pocket they leave free.',
      title: 'Swap these cards?',
    });
  });
});
