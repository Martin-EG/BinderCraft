import { expect, it, vi } from 'vitest';

import { createTestImage } from '../testing/createTestImage';
import { releaseImage } from './releaseImage';

it('frees the pixels and the address of an image', () => {
  const revoke = vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
  const image = createTestImage();
  const close = vi.fn();
  Object.assign(image.source, { close });
  releaseImage(image);

  expect(close).toHaveBeenCalledOnce();
  expect(revoke).toHaveBeenCalledExactlyOnceWith(image.url);
});
