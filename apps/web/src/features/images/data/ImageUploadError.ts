export class ImageUploadError extends Error {
  override readonly name = 'ImageUploadError';

  constructor(readonly code: string) {
    super(`Image upload failed: ${code}`);
  }
}
