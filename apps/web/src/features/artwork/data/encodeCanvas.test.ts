import { describe, expect, it } from 'vitest';

import { readPngSize } from '@bindercraft/print';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { encodeCanvas } from './encodeCanvas';

describe('encodeCanvas', () => {
  it('encodes the whole canvas', async () => {
    const png = await encodeCanvas(createSplitCanvas(30, 20, ['red']), 150);

    expect(readPngSize(png)).toEqual({ width: 30, height: 20 });
  });
});
