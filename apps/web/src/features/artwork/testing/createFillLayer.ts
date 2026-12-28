import type { FillLayer } from '../types/layer';

export const createFillLayer = (overrides: Partial<FillLayer> = {}): FillLayer => ({
  id: 'fill',
  kind: 'fill',
  color: '#0000ff',
  isLocked: false,
  isVisible: true,
  name: '',
  opacity: 100,
  pockets: null,
  rotation: 0,
  scale: 100,
  x: 50,
  y: 50,
  ...overrides,
});
