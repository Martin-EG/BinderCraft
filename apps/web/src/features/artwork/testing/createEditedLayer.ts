import { createTestImage } from '@features/images/testing/createTestImage';

import { NO_MASK } from '../data/maskOptions';
import type { EditedImageLayer } from '../types/layer';

export const createEditedLayer = (
  overrides: Partial<EditedImageLayer> = {},
): EditedImageLayer => ({
  ...NO_MASK,
  id: 'layer',
  image: createTestImage(),
  kind: 'image',
  isLocked: false,
  isVisible: true,
  name: 'art.png',
  opacity: 100,
  pockets: null,
  rotation: 0,
  scale: 100,
  x: 50,
  y: 50,
  ...overrides,
});
