import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import { MaskedImage } from './MaskedImage';

it('cuts the image to a shape inside the insert', () => {
  const { container } = renderWithDesign(
    <MaskedImage
      artboard={{ height: 100, width: 150 }}
      insert={{ height: 100, width: 75, x: 75, y: 0 }}
      layer={createEditedLayer({ mask: 'diamond', maskX: 0, opacity: 50, rotation: 30 })}
    />,
  );
  const mask = container.querySelector('span');

  expect(mask?.style.clipPath).toMatch(/^polygon\(50% 0%, 100% 50%/);
  expect(mask).toHaveStyle({ opacity: '0.5', transform: 'rotate(30deg)' });
  expect(Number.parseFloat(mask?.style.width ?? '')).toBeCloseTo(133.33);
  expect(container.querySelector('img')).toHaveStyle({ left: '0%', width: '150%' });
});
