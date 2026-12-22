import { describe, expect, it, vi } from 'vitest';

import { cardRepository } from './cardRepository';

vi.unmock('./cardRepository');

describe('cardRepository', () => {
  it('connects storage without requiring settings at import time', () => {
    expect(Object.keys(cardRepository).toSorted()).toEqual([
      'list',
      'remove',
      'save',
      'update',
    ]);
  });
});
