import type { ImageBytes } from '../types/image';

export const joinBytes = (parts: readonly ImageBytes[]): ImageBytes => {
  const joined = new Uint8Array(parts.reduce((total, { length }) => total + length, 0));
  let offset = 0;
  for (const part of parts) {
    joined.set(part, offset);
    offset += part.length;
  }
  return joined;
};
