import { describe, expect, it } from 'vitest';

import { binderTemplates } from '@bindercraft/domain';

import { cardSize } from './cardSize';

describe('cardSize', () => {
  it('fits every supported pocket', () => {
    for (const { geometry } of binderTemplates) {
      expect(cardSize.width).toBeLessThan(geometry.aperture.width);
      expect(cardSize.height).toBeLessThan(geometry.aperture.height);
    }
  });
});
