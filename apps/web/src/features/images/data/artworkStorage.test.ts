import { describe, expect, it, vi } from 'vitest';

import { artworkStorage } from './artworkStorage';

vi.unmock('./artworkStorage');

describe('artworkStorage', () => {
  it('connects storage without requiring settings at import time', () => {
    expect(Object.keys(artworkStorage).toSorted()).toEqual([
      'copy',
      'copyPreview',
      'downloadOriginal',
      'getPreviewUrls',
      'remove',
      'removeAll',
      'upload',
      'uploadPreview',
    ]);
  });
});
