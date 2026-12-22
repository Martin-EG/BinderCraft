import { fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { InsertPreview } from './InsertPreview';

describe('InsertPreview', () => {
  it('shows the same crop that will be printed', () => {
    const trim = { width: 50, height: 100 };
    const { container } = renderWithDesign(
      <InsertPreview
        aperture={{ width: 60, height: 100 }}
        cropWindow={{
          position: { row: 0, column: 1 },
          originMm: { x: 50, y: 0 },
          pixels: { left: 50, top: 0, right: 100, bottom: 100 },
          trim,
        }}
        framing={{ zoom: 1, focusX: 0.5, focusY: 0.5 }}
        image={{ source: { width: 200, height: 200 } as ImageBitmap, url: 'blob:art' }}
        masterMm={{ width: 100, height: 100 }}
      />,
    );

    const image = container.querySelector('img');
    expect(image).toHaveStyle({
      left: '-100%',
      top: '0%',
      width: '200%',
      height: '100%',
    });

    expect(container.querySelector('[data-skeleton]')).toBeVisible();
    if (image) fireEvent.load(image);
    expect(container.querySelector('[data-skeleton]')).toBeNull();
  });
});
