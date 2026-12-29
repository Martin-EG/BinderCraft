import { act, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { catalogProvider } from '@features/catalog/data/catalogProvider';
import { artworkStorage } from '@features/images/data/artworkStorage';

import { cardRepository } from '../data/cardRepository';
import * as cardIndex from '../data/createCardIndex';
import * as photoIds from '../data/listPhotoIds';
import * as savedPicks from '../data/mergeSavedPicks';
import { usePickedCardStore } from '../data/pickedCardStore';
import { photoCard } from '../testing/photoCard';
import { imagelessCard, pickedCard } from '../testing/pickedCard';
import { renderWithCards } from '../testing/renderWithCards';
import { PlacedCard } from './PlacedCard';

const saved = Array.from({ length: 12 }, (_, index) => ({
  ...photoCard,
  id: `card-${index}`,
  name: `Card ${index}`,
}));

const plainCard = { id: 'plain', name: 'Recovered', setName: '', collectorNumber: '' };

const renderCards = (count: number) =>
  renderWithCards(
    <>
      {saved.slice(0, count).map(({ id }) => (
        <PlacedCard cardId={id} key={id} />
      ))}
    </>,
  );

beforeEach(() => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [], savedIds: [] });
});
afterEach(() => vi.restoreAllMocks());

describe('CardCollectionProvider', () => {
  it('computes the collection as often for many cards as for one', async () => {
    vi.spyOn(cardRepository, 'list').mockResolvedValue([...saved, imagelessCard]);
    const loadEnglish = vi.spyOn(catalogProvider, 'getEnglishImages');
    const loadPhotos = vi.spyOn(artworkStorage, 'getPreviewUrls');
    const work = [
      vi.spyOn(savedPicks, 'mergeSavedPicks'),
      vi.spyOn(cardIndex, 'createCardIndex'),
      vi.spyOn(photoIds, 'listPhotoIds'),
      loadEnglish,
      loadPhotos,
    ];
    const countWork = async (cardCount: number) => {
      work.forEach((step) => step.mockClear());
      const { container, unmount } = renderCards(cardCount);
      await waitFor(() =>
        expect(container.querySelectorAll('img')).toHaveLength(cardCount),
      );
      await waitFor(() => expect(loadEnglish).toHaveBeenCalled());
      const counts = work.map((step) => step.mock.calls.length);
      unmount();
      return counts;
    };

    const single = await countWork(1);
    expect(single.every((count) => count > 0)).toBe(true);
    expect(await countWork(saved.length)).toEqual(single);
  });

  it('loads nothing until a card is needed', async () => {
    const list = vi.spyOn(cardRepository, 'list');
    const view = renderWithCards(<p>No cards</p>);
    expect(list).not.toHaveBeenCalled();

    view.rerender(<PlacedCard cardId="sample-1" />);
    await waitFor(() => expect(list).toHaveBeenCalledOnce());
  });

  it('loads again when a card appears after a failed load', async () => {
    const list = vi.spyOn(cardRepository, 'list').mockRejectedValue(new Error('Offline'));
    const view = renderCards(1);
    expect(await screen.findByText('Unknown card')).toBeVisible();
    expect(list).toHaveBeenCalledOnce();

    view.rerender(<p>No cards</p>);
    list.mockResolvedValue([plainCard]);
    view.rerender(
      <>
        <PlacedCard cardId={plainCard.id} />
        <PlacedCard cardId={plainCard.id} />
      </>,
    );
    expect(await screen.findAllByText('Recovered')).toHaveLength(2);
    expect(list).toHaveBeenCalledTimes(2);
  });

  it('shows a card picked after the collection was loaded', async () => {
    renderWithCards(<PlacedCard cardId={pickedCard.id} />);
    expect(await screen.findByText('Unknown card')).toBeVisible();

    act(() => usePickedCardStore.getState().add(pickedCard));
    expect(screen.queryByText('Unknown card')).not.toBeInTheDocument();
  });
});
