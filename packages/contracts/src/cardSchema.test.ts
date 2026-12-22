import { describe, expect, it } from 'vitest';

import { cardSchema } from './cardSchema';

const card = { id: 'card', name: ' Mossfang ', setName: '', collectorNumber: '' };

describe('cardSchema', () => {
  it('trims text and accepts missing set details', () => {
    expect(cardSchema.parse(card)).toMatchObject({ name: 'Mossfang', setName: '' });
  });

  it('requires a name', () => {
    expect(cardSchema.safeParse({ ...card, name: '  ' }).success).toBe(false);
  });
});
