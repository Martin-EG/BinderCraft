import { expect, it } from 'vitest';

import { binderTemplates } from '@bindercraft/domain';

import { cardSlot } from './cardSlot';

it('fits every pocket', () => {
  for (const { geometry } of binderTemplates) {
    expect(cardSlot.width).toBeLessThanOrEqual(geometry.aperture.width);
    expect(cardSlot.height).toBeLessThanOrEqual(geometry.aperture.height);
  }
});
