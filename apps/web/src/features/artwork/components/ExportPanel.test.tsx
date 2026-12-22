import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/binder/testing/renderFeature';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { downloadFile } from '../data/downloadFile';
import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { createImageFile } from '../testing/createImageFile';
import { createSplitCanvas } from '../testing/createSplitCanvas';
import { ExportPanel } from './ExportPanel';

vi.mock('../data/downloadFile', () => ({ downloadFile: vi.fn() }));

const setup = (overrides: Partial<ComponentProps<typeof ExportPanel>> = {}) => {
  const source = createSplitCanvas(100, 100, ['red']) as unknown as ImageBitmap;
  return renderFeature(
    <ExportPanel
      binder={artworkBinder}
      framing={{ zoom: 1, focusX: 0.5, focusY: 0.5 }}
      gapMode="compensated"
      image={{ source, file: createImageFile(), url: 'blob:art' }}
      leafNumber={1}
      plan={createArtworkPlan({
        face: artworkFace,
        gapMode: 'compensated',
        geometry: testTemplate.geometry,
        region: [{ row: 0, column: 0 }],
      })}
      side="front"
      {...overrides}
    />,
  );
};

beforeEach(() => vi.mocked(downloadFile).mockReset());
afterEach(() => vi.restoreAllMocks());

describe('ExportPanel', () => {
  it('states that physical fit is unverified', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'Test print' })).toBeVisible();
    expect(screen.getByText(/have not been checked on a real binder/)).toBeVisible();
  });

  it.each([
    ['Download PDF', 'application/pdf'],
    ['Download PNGs and PDF', 'application/zip'],
  ])('%s creates the matching file', async (name, mimeType) => {
    setup();
    await userEvent.click(screen.getByRole('radio', { name: 'A4' }));
    await userEvent.click(screen.getByRole('button', { name }));

    await waitFor(() =>
      expect(downloadFile).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ mimeType }),
      ),
    );
  });

  it.each([
    [{ image: null }, 'Choose an image to export.'],
    [{ plan: null }, 'Include at least one empty pocket.'],
  ])('explains why export is unavailable', (overrides, reason) => {
    setup(overrides);

    expect(screen.getByRole('status')).toHaveTextContent(reason);
    screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
  });

  it('reports a failed export', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) =>
      callback(null),
    );
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be created');
  });
});
