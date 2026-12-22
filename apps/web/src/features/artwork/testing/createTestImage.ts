import type { ArtworkImage } from '../types/artwork';
import { createImageFile } from './createImageFile';
import { createSplitCanvas } from './createSplitCanvas';

export const createTestImage = (): ArtworkImage => ({
  file: createImageFile(),
  source: createSplitCanvas(300, 200, ['red']) as unknown as ImageBitmap,
  url: 'blob:art',
});
