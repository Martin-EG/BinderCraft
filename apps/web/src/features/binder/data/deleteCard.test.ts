import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { artworkStorage } from '@features/artwork/data/artworkStorage';

import { photoCard } from '../testing/photoCard';
import { buildPickedBinder, pickedCard } from '../testing/pickedCard';
import { CardInUseError } from './CardInUseError';
import { cardRepository } from './cardRepository';
import { deleteCard } from './deleteCard';
import { usePickedCardStore } from './pickedCardStore';
import { sampleCards } from './sampleCards';
import { useWorkspaceStore } from './workspaceStore';

beforeEach(async () => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [], savedIds: [] });
  useWorkspaceStore.getState().open(buildBinder());
  await cardRepository.save(photoCard);
});
afterEach(() => vi.restoreAllMocks());

describe('deleteCard', () => {
  it('deletes the card, its photo and its selection', async () => {
    const remove = vi.spyOn(artworkStorage, 'remove');
    useWorkspaceStore.getState().select({ kind: 'card', cardId: photoCard.id });
    await deleteCard(photoCard);

    expect(await cardRepository.list()).toEqual(sampleCards);
    expect(remove).toHaveBeenCalledExactlyOnceWith(['photo-asset']);
    expect(useWorkspaceStore.getState().selection).toBeNull();
    expect(usePickedCardStore.getState().cards).toMatchObject([
      { id: photoCard.id, photo: undefined },
    ]);
  });

  it('keeps a card that the open binder uses', async () => {
    useWorkspaceStore.getState().open(buildPickedBinder());
    const remove = vi.spyOn(cardRepository, 'remove');

    await expect(deleteCard(pickedCard)).rejects.toBeInstanceOf(CardInUseError);
    expect(remove).not.toHaveBeenCalled();
  });

  it('keeps the photo when another binder uses the card', async () => {
    vi.spyOn(cardRepository, 'remove').mockRejectedValue(new CardInUseError());
    const remove = vi.spyOn(artworkStorage, 'remove');

    await expect(deleteCard(photoCard)).rejects.toBeInstanceOf(CardInUseError);
    expect(remove).not.toHaveBeenCalled();
  });
});
