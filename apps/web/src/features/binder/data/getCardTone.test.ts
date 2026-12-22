import { describe, expect, it } from 'vitest';

import { getCardTone } from './getCardTone';

describe('getCardTone', () => {
  it('is stable for a card', () => {
    expect(getCardTone('sample-1')).toBe(getCardTone('sample-1'));
  });

  it('varies between neighboring cards', () => {
    expect(getCardTone('sample-1')).not.toBe(getCardTone('sample-2'));
  });
});
