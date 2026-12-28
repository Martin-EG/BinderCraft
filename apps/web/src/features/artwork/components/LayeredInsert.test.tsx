import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import { LayeredInsert } from './LayeredInsert';

it('shows visible layers in order with the same placement that is printed', () => {
  const trim = { width: 75, height: 100 };
  const { container } = renderWithDesign(
    <LayeredInsert
      aperture={trim}
      cropWindow={{
        position: { row: 0, column: 1 },
        originMm: { x: 75, y: 0 },
        pixels: { left: 75, top: 0, right: 150, bottom: 100 },
        trim,
      }}
      layers={[
        createEditedLayer(),
        createEditedLayer({ id: 'hidden', isVisible: false }),
        createEditedLayer({ id: 'elsewhere', pockets: [{ row: 0, column: 0 }] }),
        createEditedLayer({ id: 'top', opacity: 40, rotation: 90, scale: 50 }),
      ]}
      masterMm={{ width: 150, height: 100 }}
    />,
  );
  const [base, top, ...rest] = container.querySelectorAll('img');

  expect(rest).toEqual([]);
  expect(base).toHaveStyle({ left: '-100%', top: '0%', width: '200%', height: '100%' });
  expect(top).toHaveStyle({
    left: '-50%',
    opacity: '0.4',
    top: '25%',
    transform: 'rotate(90deg)',
    width: '100%',
  });
});
