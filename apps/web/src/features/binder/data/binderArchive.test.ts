import { describe, expect, it, vi } from 'vitest';

import { binderArchive } from './binderArchive';

vi.unmock('./binderArchive');

describe('binderArchive', () => {
  it('connects storage without requiring settings at import time', () => {
    expect(Object.keys(binderArchive).toSorted()).toEqual(['listIds', 'setArchived']);
  });
});
