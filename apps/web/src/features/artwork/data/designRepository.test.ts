import { describe, expect, it, vi } from 'vitest';

import { designRepository } from './designRepository';

vi.unmock('./designRepository');

describe('designRepository', () => {
  it('connects storage without requiring settings at import time', () => {
    expect(Object.keys(designRepository).toSorted()).toEqual(['list', 'remove', 'save']);
  });
});
