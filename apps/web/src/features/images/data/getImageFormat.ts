import type { ImageFormat } from '../types/image';
import { readAscii } from './readAscii';

export const getImageFormat = (header: Uint8Array): ImageFormat | null => {
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return 'jpeg';
  if (header[0] === 0x89 && readAscii(header, 1, 4) === 'PNG') return 'png';
  const isWebp =
    readAscii(header, 0, 4) === 'RIFF' && readAscii(header, 8, 12) === 'WEBP';
  return isWebp ? 'webp' : null;
};
