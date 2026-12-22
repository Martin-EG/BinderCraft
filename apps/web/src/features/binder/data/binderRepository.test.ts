import { describe, expect, it, vi } from 'vitest';

import { binderRepository } from './binderRepository';

vi.unmock('./binderRepository');

describe('binderRepository', () => {
  it('connects storage without requiring settings at import time', () => {
    expect(Object.keys(binderRepository).toSorted()).toEqual([
      'get',
      'list',
      'remove',
      'save',
    ]);
  });
});
