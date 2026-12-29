import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { createImageFile } from '@features/images/testing/createImageFile';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { designRepository } from '../data/designRepository';
import { downloadFile } from '../data/downloadFile';
import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { ArtworkEditor } from './ArtworkEditor';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../data/downloadFile', () => ({ downloadFile: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.stubGlobal('createImageBitmap', async () =>
    Object.assign(createSplitCanvas(300, 200, ['red', 'blue']), { close: vi.fn() }),
  );
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});

const other = {
  design: { ...testDesign, id: 'other' },
  previewUrl: 'https://files/other',
};
const editorProps = {
  binder: artworkBinder,
  designId: 'design',
  face: artworkFace,
  hasSwitched: false,
  leafNumber: 1,
  onAdd: vi.fn(),
  onOpen: vi.fn(),
  saved: null,
};

describe('ArtworkEditor', () => {
  it('goes from an image to a downloaded print', async () => {
    const { container } = renderWithCards(
      <ArtworkEditor {...editorProps} artworks={[]} />,
    );
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeDisabled();

    await userEvent.upload(screen.getByLabelText('Add an image'), createImageFile());
    expect(await screen.findByText(/may look soft/)).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Save design' }));
    expect(await screen.findByRole('button', { name: 'Remove design' })).toBeVisible();
    expect(await designRepository.list(artworkBinder.id)).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: 'Pocket 4, not included' }));
    expect(screen.getByText('Not saved yet')).toBeVisible();
    expect(screen.getByText('3 inserts')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(downloadFile).toHaveBeenCalledOnce());
  });

  it('combines several images in one design', async () => {
    const { container } = renderWithCards(
      <ArtworkEditor {...editorProps} artworks={[]} />,
    );
    const field = screen.getByLabelText('Add an image');
    await userEvent.upload(field, createImageFile());
    await screen.findByRole('button', { name: 'Hide art.png' });
    expect(container.querySelectorAll('button[aria-pressed] span img')).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: 'Duplicate' }));
    expect(container.querySelectorAll('button[aria-pressed] span img')).toHaveLength(4);
    await userEvent.click(screen.getByRole('button', { name: 'Save design' }));
    await screen.findByRole('button', { name: 'Remove design' });

    const [design] = await designRepository.list(artworkBinder.id);
    expect(design?.layers).toMatchObject([{ name: 'art.png' }, { name: 'art.png copy' }]);
  });

  it('undoes changes and saves an image that was brought back', async () => {
    renderWithCards(<ArtworkEditor {...editorProps} artworks={[]} />);
    await userEvent.upload(screen.getByLabelText('Add an image'), createImageFile());
    await screen.findByRole('button', { name: 'Hide art.png' });
    await userEvent.click(screen.getByRole('button', { name: 'Add text' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save design' }));
    await screen.findByText('Saved');
    await userEvent.click(screen.getByRole('button', { name: 'art.png' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete layer' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save design' }));
    await screen.findByText('Saved');

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Hide art.png' })).toBeVisible();
    expect(screen.getByText('Not saved yet')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Save design' }));
    await screen.findByText('Saved');
    const [design] = await designRepository.list(artworkBinder.id);
    expect(design?.layers).toHaveLength(2);
  });

  it('starts beside other artwork and protects unsaved work', async () => {
    renderWithCards(<ArtworkEditor {...editorProps} artworks={[other]} />);
    const taken = screen.getByRole('button', { name: 'Pocket 1, used by artwork 1' });
    expect(screen.getByRole('button', { name: 'Pocket 4, included' })).toBeVisible();
    await userEvent.click(taken);
    expect(editorProps.onOpen).toHaveBeenCalledExactlyOnceWith('other');

    await userEvent.upload(screen.getByLabelText('Add an image'), createImageFile());
    await screen.findByText('Not saved yet');
    await userEvent.click(screen.getByRole('button', { name: 'Artwork 1' }));
    expect(editorProps.onOpen).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Leave' }));
    expect(editorProps.onOpen).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['one free pocket', testDesign.region, false],
    ['no free pocket', [...testDesign.region, { row: 1, column: 1 }], true],
  ])('handles %s', (_, region, isDisabled) => {
    const current = { ...other, design: { ...testDesign, region } };
    renderWithCards(<ArtworkEditor {...editorProps} artworks={[current]} />);
    const add = screen.getByRole('button', { name: 'Add artwork' });

    expect(add.hasAttribute('disabled')).toBe(isDisabled);
  });
});
