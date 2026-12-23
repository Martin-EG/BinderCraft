import { describe, expect, it } from 'vitest';

import { ImageLoadError } from './ImageLoadError';

describe('ImageLoadError', () => {
  it('carries a machine-readable code', () => {
    expect(new ImageLoadError('size')).toMatchObject({
      name: 'ImageLoadError',
      code: 'size',
    });
  });
});
