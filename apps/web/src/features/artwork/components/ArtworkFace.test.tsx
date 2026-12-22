import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/binder/testing/renderFeature';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { artworkFace } from '../testing/artworkFixture';
import { createImageFile } from '../testing/createImageFile';
import { testDesign } from '../testing/designFixture';
import { ArtworkFace } from './ArtworkFace';

const region = [
  { row: 0, column: 0 },
  { row: 1, column: 0 },
];
const other = {
  design: { ...testDesign, region: [{ row: 1, column: 1 }] },
  previewUrl: 'https://files/other',
};
const { geometry } = testTemplate;

beforeEach(() => localStorage.clear());

describe('ArtworkFace', () => {
  it('protects cards and previews artwork only in printed pockets', async () => {
    const onOpen = vi.fn();
    const onToggle = vi.fn();
    const image = {
      source: { width: 100, height: 100 } as ImageBitmap,
      file: createImageFile(),
      url: 'blob:art',
    };
    const { container } = renderFeature(
      <ArtworkFace
        artworks={[other]}
        designId="new"
        face={artworkFace}
        framing={{ zoom: 1, focusX: 0.5, focusY: 0.5 }}
        geometry={geometry}
        image={image}
        leafNumber={1}
        onOpen={onOpen}
        onToggle={onToggle}
        plan={createArtworkPlan({
          face: artworkFace,
          gapMode: 'compensated',
          geometry,
          region,
        })}
        region={region}
      />,
    );

    expect(
      await screen.findByRole('button', { name: 'Pocket 3, reserved for Mossfang' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('img')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Pocket 1, included' })).toContainElement(
      container.querySelector('img'),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Pocket 2, not included' }));
    expect(onToggle).toHaveBeenCalledExactlyOnceWith({ row: 0, column: 1 });

    await userEvent.click(
      screen.getByRole('button', { name: 'Pocket 4, used by artwork 1' }),
    );
    expect(onOpen).toHaveBeenCalledExactlyOnceWith('design');
    expect(onToggle).toHaveBeenCalledOnce();
  });
});
