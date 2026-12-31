import { ImageLoadError } from '../validation/ImageLoadError';

const MAX_PARTS = 100_000;

// Millions of empty parts fit in one file and would use up the memory of the server.
export const checkPartCount = (parts: readonly unknown[]): void => {
  if (parts.length > MAX_PARTS) throw new ImageLoadError('damaged');
};
