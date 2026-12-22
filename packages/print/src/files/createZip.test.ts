import { unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';

import { createZip } from './createZip';

describe('createZip', () => {
  it('preserves every file byte for byte', () => {
    const files = {
      'manifest.json': new TextEncoder().encode('{}'),
      'inserts/a.png': new Uint8Array([1, 2, 3]),
    };

    expect(unzipSync(createZip(files))).toEqual(files);
  });
});
