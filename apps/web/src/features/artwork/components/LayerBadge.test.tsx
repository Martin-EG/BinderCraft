import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import type { EditedLayer } from '../types/layer';
import { LayerBadge } from './LayerBadge';

const setup = (layer: EditedLayer) =>
  renderWithDesign(<LayerBadge layer={layer} />).container;

describe('LayerBadge', () => {
  it('shows an image, a color or a text symbol', () => {
    expect(setup(createEditedLayer()).querySelector('img')).toBeVisible();
    expect(setup(createFillLayer()).querySelector('span')).toHaveStyle({
      backgroundColor: 'rgb(0, 0, 255)',
    });
    expect(setup(createTextLayer()).querySelector('svg')).toBeVisible();
  });
});
