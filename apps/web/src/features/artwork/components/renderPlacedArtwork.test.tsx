import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderWithDesign } from '@bindercraft/shared/testing';

import { artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { renderPlacedArtwork } from './renderPlacedArtwork';

const region = [
  { row: 0, column: 0 },
  { row: 1, column: 0 },
];
const artwork = { design: { ...testDesign, region }, previewUrl: 'https://files/asset' };
const render = (row: number, column: number) =>
  renderPlacedArtwork(artwork, artworkFace, testTemplate.geometry, { row, column });

describe('renderPlacedArtwork', () => {
  it('shows the saved crop in an empty pocket', () => {
    const { container } = renderWithDesign(<>{render(0, 0)}</>);

    expect(container.querySelector('img')).toHaveAttribute('src', 'https://files/asset');
  });

  it('leaves reserved and unselected pockets alone', () => {
    expect(render(1, 0)).toBeNull();
    expect(render(0, 1)).toBeNull();
  });
});
