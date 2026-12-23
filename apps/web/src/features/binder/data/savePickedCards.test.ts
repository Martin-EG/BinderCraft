import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { buildPickedBinder, pickedCard } from '@features/cards/testing/pickedCard';

import { savePickedCards } from './savePickedCards';

beforeEach(() => usePickedCardStore.setState({ cards: [pickedCard], savedIds: [] }));

describe('savePickedCards', () => {
  it('saves placed cards once', async () => {
    const save = vi.fn(async () => pickedCard);
    await savePickedCards({ save }, buildBinder());
    expect(save).not.toHaveBeenCalled();

    await savePickedCards({ save }, buildPickedBinder());
    await savePickedCards({ save }, buildPickedBinder());
    expect(save).toHaveBeenCalledExactlyOnceWith(pickedCard);
  });

  it('tries again after a failure', async () => {
    const save = vi
      .fn(async () => pickedCard)
      .mockRejectedValueOnce(new Error('Offline'));
    const binder = buildPickedBinder();
    await expect(savePickedCards({ save }, binder)).rejects.toThrow('Offline');
    await savePickedCards({ save }, binder);

    expect(save).toHaveBeenCalledTimes(2);
  });
});
