import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { artworkStorage } from '@features/images/data/artworkStorage';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { designRepository } from '../data/designRepository';
import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { FaceEditor } from './FaceEditor';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const artworks = [
  { design: { ...testDesign, id: 'first' }, previewUrl: 'https://files/first' },
];

const setup = () =>
  renderWithCards(
    <FaceEditor
      artworks={artworks}
      binder={artworkBinder}
      face={artworkFace}
      leafNumber={1}
    />,
  );

beforeEach(async () => {
  localStorage.clear();
  vi.stubGlobal('createImageBitmap', async () =>
    Object.assign(createSplitCanvas(300, 200, ['red']), { close: vi.fn() }),
  );
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
  await designRepository.save({ ...testDesign, id: 'first', revision: 0 });
});
afterEach(() => vi.restoreAllMocks());

describe('FaceEditor', () => {
  it('opens the first artwork, adds another and returns', async () => {
    setup();
    expect(
      await screen.findByRole('button', { name: 'Pocket 1, included' }),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Add artwork' }));
    const taken = await screen.findByRole('button', {
      name: 'Pocket 1, used by artwork 1',
    });
    expect(screen.getByRole('heading', { name: 'Artwork on this page' })).toHaveFocus();

    await userEvent.click(taken);
    expect(
      await screen.findByRole('button', { name: 'Pocket 1, included' }),
    ).toBeVisible();
  });

  it('does not open an empty editor when the original is unavailable', async () => {
    vi.spyOn(artworkStorage, 'downloadOriginal').mockRejectedValue(new Error('Offline'));
    setup();

    expect(
      await screen.findByRole('heading', { name: 'This design could not be opened' }),
    ).toBeVisible();
  });
});
