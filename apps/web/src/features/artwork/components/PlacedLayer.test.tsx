import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import type { EditedLayer } from '../types/layer';
import { PlacedLayer } from './PlacedLayer';

const setup = (layer: EditedLayer) =>
  renderWithDesign(
    <PlacedLayer
      artboard={{ height: 100, width: 150 }}
      insert={{ height: 100, width: 75, x: 75, y: 0 }}
      layer={layer}
    />,
  ).container;

describe('PlacedLayer', () => {
  it('covers the insert with a color', () => {
    expect(setup(createFillLayer({ opacity: 40 })).querySelector('span')).toHaveStyle({
      backgroundColor: 'rgb(0, 0, 255)',
      opacity: '0.4',
    });
  });

  it('moves an image into the insert', () => {
    expect(setup(createEditedLayer()).querySelector('img')).toHaveStyle({
      left: '-100%',
      width: '200%',
    });
  });

  it('cuts an image with a mask', () => {
    const mask = setup(createEditedLayer({ mask: 'star' })).querySelector('span');

    expect(mask?.style.clipPath).toContain('polygon');
  });

  it('shows text', () => {
    expect(setup(createTextLayer()).querySelector('text')).toHaveTextContent('Hello');
  });
});
