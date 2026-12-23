import type { ImageErrorCode } from '../types/image';

export class ImageLoadError extends Error {
  override readonly name = 'ImageLoadError';

  constructor(readonly code: ImageErrorCode) {
    super(code);
  }
}
