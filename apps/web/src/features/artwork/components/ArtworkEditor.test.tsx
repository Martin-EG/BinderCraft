import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/binder/testing/renderFeature';

import { designRepository } from '../data/designRepository';
import { downloadFile } from '../data/downloadFile';
import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { createImageFile } from '../testing/createImageFile';
import { createSplitCanvas } from '../testing/createSplitCanvas';
import { ArtworkEditor } from './ArtworkEditor';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../data/downloadFile', () => ({ downloadFile: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('createImageBitmap', async () =>
    Object.assign(createSplitCanvas(300, 200, ['red', 'blue']), { close: vi.fn() }),
  );
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});

describe('ArtworkEditor', () => {
  it('goes from an image to a downloaded print', async () => {
    const { container } = renderFeature(
      <ArtworkEditor binder={artworkBinder} face={artworkFace} leafNumber={1} />,
    );
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeDisabled();

    await userEvent.upload(screen.getByLabelText('Image'), createImageFile());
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
});
