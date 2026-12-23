import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/binder/testing/renderFeature';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';
import { createTestImage } from '@features/images/testing/createTestImage';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { downloadFile } from '../data/downloadFile';
import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { createEditedLayer } from '../testing/createEditedLayer';
import { testDesign } from '../testing/designFixture';
import { ExportPanel } from './ExportPanel';

vi.mock('../data/downloadFile', () => ({ downloadFile: vi.fn() }));

const other = {
  design: { ...testDesign, region: [{ row: 1, column: 1 }] },
  previewUrl: 'https://files/other',
};

const setup = (overrides: Partial<ComponentProps<typeof ExportPanel>> = {}) => {
  const source = createSplitCanvas(100, 100, ['red']) as unknown as ImageBitmap;
  return renderFeature(
    <ExportPanel
      binder={artworkBinder}
      face={artworkFace}
      gapMode="compensated"
      geometry={testTemplate.geometry}
      layers={[createEditedLayer({ image: { ...createTestImage(), source } })]}
      leafNumber={1}
      others={[]}
      plan={createArtworkPlan({
        face: artworkFace,
        gapMode: 'compensated',
        geometry: testTemplate.geometry,
        region: [{ row: 0, column: 0 }],
      })}
      {...overrides}
    />,
  );
};

beforeEach(() => vi.mocked(downloadFile).mockReset());
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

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
    [{ layers: [] }, 'Add or show a layer to export.'],
    [{ plan: null }, 'Include at least one empty pocket.'],
  ])('explains why export is unavailable', (overrides, reason) => {
    setup(overrides);

    expect(screen.getByRole('status')).toHaveTextContent(reason);
    screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
  });

  it('prints the whole page or only the current artwork', async () => {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', async () =>
      Object.assign(createSplitCanvas(300, 200, ['blue']), { close }),
    );
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
    setup({ others: [other] });
    expect(screen.getByRole('radio', { name: 'Whole page' })).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('2 inserts');
    expect(screen.getByText(/Some artwork prints at/)).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() =>
      expect(downloadFile).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ name: 'bindercraft-leaf-1-front-page.pdf' }),
      ),
    );
    expect(close).toHaveBeenCalledOnce();

    await userEvent.click(screen.getByRole('radio', { name: 'This artwork' }));
    expect(screen.getByRole('status')).toHaveTextContent('1 insert');
  });

  it('prints saved artwork while new artwork has no image', () => {
    setup({ layers: [], others: [other] });

    expect(screen.getByRole('status')).toHaveTextContent('1 insert');
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeEnabled();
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
