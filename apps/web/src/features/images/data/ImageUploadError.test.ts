import { expect, it } from 'vitest';

import { ImageUploadError } from './ImageUploadError';

it('carries the code of the server', () => {
  expect(new ImageUploadError('size')).toMatchObject({
    name: 'ImageUploadError',
    code: 'size',
  });
});
