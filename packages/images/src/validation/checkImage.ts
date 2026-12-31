import { getImageFormat } from '../format/getImageFormat';
import { joinBytes } from '../format/joinBytes';
import { listCleanParts } from '../metadata/listCleanParts';
import type { CheckedImage, ImageBytes, ImageRole } from '../types/image';
import { imageLimits } from './imageLimits';
import { ImageLoadError } from './ImageLoadError';
import { readImageSize } from './readImageSize';

// Returns a clean copy. Its type comes from the content, never from what the sender says.
export const checkImage = (bytes: ImageBytes, role: ImageRole): CheckedImage => {
  const limit = imageLimits[role];
  if (bytes.length > limit.bytes) throw new ImageLoadError('size');
  const format = getImageFormat(bytes);
  const isAllowed = role === 'original' || format === 'jpeg';
  if (!format || !isAllowed) throw new ImageLoadError('type');

  const cleaned = joinBytes(listCleanParts(bytes, format));
  const size = readImageSize(cleaned, format);
  if (!size) throw new ImageLoadError('damaged');
  const isTooLarge =
    size.width * size.height > limit.pixels ||
    Math.max(size.width, size.height) > limit.edge;
  if (isTooLarge) throw new ImageLoadError('size');
  return { bytes: cleaned, type: `image/${format}` };
};
