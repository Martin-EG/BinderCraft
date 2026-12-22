import { expect, it } from 'vitest';

import { pickedCard } from '../testing/pickedCard';
import { mergeSavedPicks } from './mergeSavedPicks';
import { sampleCards } from './sampleCards';

it('adds only saved cards that the loaded list does not have', () => {
  const waiting = { ...pickedCard, id: 'waiting' };
  const picked = [waiting, pickedCard];

  expect(mergeSavedPicks(sampleCards, picked, ['picked'])).toEqual([
    pickedCard,
    ...sampleCards,
  ]);
  expect(mergeSavedPicks([pickedCard], picked, ['picked'])).toEqual([pickedCard]);
});
