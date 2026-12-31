import type { ImageFault } from '../types/image';

export class ImageLoadError extends Error {
  override readonly name = 'ImageLoadError';

  constructor(readonly code: ImageFault) {
    super(code);
  }
}
