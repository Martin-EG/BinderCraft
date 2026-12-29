import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { designRepository } from '@features/artwork/data/designRepository';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { cardRepository } from '@features/cards/data/cardRepository';
import { useCardImageUrls } from '@features/cards/hooks/useCardImageUrls';
import { useCards } from '@features/cards/hooks/useCards';
import { pickedCard } from '@features/cards/testing/pickedCard';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { renderFeature } from '@features/common/testing/renderFeature';
import { artworkStorage } from '@features/images/data/artworkStorage';

import { testShared } from '../testing/sharedFixture';
import { SharedSourceProvider } from './SharedSourceProvider';

const [sharedDesign] = testShared.designs;
const photoCard = testShared.cards.find(({ photo }) => photo) ?? null;

const CardNames = () => <p>{useCards().data?.map(({ name }) => name)}</p>;

const SharedContent = () => {
  const { getArtworks } = useBinderArtwork(testShared.binder.id);
  const { urls } = useCardImageUrls(photoCard);
  const [artwork] = getArtworks(sharedDesign?.faceId ?? '');
  return (
    <>
      <CardNames />
      <p>Artwork: {artwork?.previewUrl}</p>
      <p>Photo: {urls?.large}</p>
    </>
  );
};

afterEach(() => vi.restoreAllMocks());

describe('SharedSourceProvider', () => {
  it('serves shared cards and follows renewed content', async () => {
    const { rerender } = renderFeature(
      <SharedSourceProvider shared={testShared}>
        <CardNames />
      </SharedSourceProvider>,
    );
    expect(await screen.findByText('Snapshot')).toBeVisible();

    const cards = testShared.cards.map((card) => ({ ...card, name: 'Renamed' }));
    rerender(
      <SharedSourceProvider shared={{ ...testShared, cards }}>
        <CardNames />
      </SharedSourceProvider>,
    );
    expect(await screen.findByText('Renamed')).toBeVisible();
  });

  it('hides the cards of a visitor whose collection is already loaded', async () => {
    vi.spyOn(cardRepository, 'list').mockResolvedValue([
      { ...pickedCard, name: 'Private card' },
    ]);
    renderWithCards(
      <>
        <CardNames />
        <SharedSourceProvider shared={testShared}>
          <section aria-label="Shared">
            <CardNames />
          </section>
        </SharedSourceProvider>
      </>,
    );
    expect(await screen.findByText('Private card')).toBeVisible();

    const shared = screen.getByRole('region', { name: 'Shared' });
    expect(await within(shared).findByText('Snapshot')).toBeVisible();
    expect(within(shared).queryByText(/Private card/)).not.toBeInTheDocument();
  });

  it('never reads the account of the visitor', async () => {
    const accountReads = [
      vi.spyOn(cardRepository, 'list'),
      vi.spyOn(designRepository, 'list'),
      vi.spyOn(artworkStorage, 'getPreviewUrls'),
    ];
    renderFeature(
      <SharedSourceProvider shared={testShared}>
        <SharedContent />
      </SharedSourceProvider>,
    );

    expect(await screen.findByText('Snapshot')).toBeVisible();
    expect(await screen.findByText('Artwork: https://files/asset')).toBeVisible();
    expect(await screen.findByText(/^Photo: https:\/\/files\//)).toBeVisible();
    accountReads.forEach((read) => expect(read).not.toHaveBeenCalled());
  });
});
