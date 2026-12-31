import { getImageFormat } from '../format/getImageFormat';
import { ImageLoadError } from '../validation/ImageLoadError';
import { listCleanParts } from './listCleanParts';

export const removeMetadata = async (file: Blob): Promise<Blob> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const format = getImageFormat(bytes);
  if (!format) throw new ImageLoadError('type');
  return new Blob(listCleanParts(bytes, format), { type: file.type });
};
