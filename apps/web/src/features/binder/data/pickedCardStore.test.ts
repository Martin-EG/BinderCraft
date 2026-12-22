import { beforeEach, expect, it } from 'vitest';

import { usePickedCardStore } from './pickedCardStore';
import { sampleCards } from './sampleCards';

beforeEach(() => usePickedCardStore.setState({ cards: [], savedIds: [] }));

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

it('prepares a deleted card to be saved again', () => {
  const [card] = sampleCards;
  if (!card) throw new Error('Expected a sample card');
  usePickedCardStore.setState({ cards: [card], savedIds: [card.id] });
  usePickedCardStore.getState().release({ ...card, name: 'Released' });

  expect(usePickedCardStore.getState()).toMatchObject({
    cards: [{ id: card.id, name: 'Released' }],
    savedIds: [],
  });
});
