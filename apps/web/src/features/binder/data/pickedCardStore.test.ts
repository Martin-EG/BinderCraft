import { expect, it } from 'vitest';

import { usePickedCardStore } from './pickedCardStore';
import { sampleCards } from './sampleCards';

it('keeps the newest pick first and remembers saved cards', () => {
  const { add, markSaved } = usePickedCardStore.getState();
  const [first, second] = sampleCards;
  if (!first || !second) throw new Error('Expected sample cards');
  add(first);
  add(second);
  markSaved(first.id);

  expect(usePickedCardStore.getState()).toMatchObject({
    cards: [second, first],
    savedIds: [first.id],
  });
});
