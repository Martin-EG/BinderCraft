import type { EditedLayer } from '../types/layer';
import { createTestImage } from './createTestImage';

export const createEditedLayer = (overrides: Partial<EditedLayer> = {}): EditedLayer => ({
  id: 'layer',
  image: createTestImage(),
  isLocked: false,
  isVisible: true,
  name: 'art.png',
  opacity: 100,
  rotation: 0,
  scale: 100,
  x: 50,
  y: 50,
  ...overrides,
});
