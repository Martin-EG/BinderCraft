import { describe, expect, it } from 'vitest';

import { toArtworkFraming } from './toArtworkFraming';

describe('toArtworkFraming', () => {
  it('converts control percentages to fractions', () => {
    expect(toArtworkFraming({ zoom: 150, horizontal: 25, vertical: 100 })).toEqual({
      zoom: 1.5,
      focusX: 0.25,
      focusY: 1,
    });
  });
});
