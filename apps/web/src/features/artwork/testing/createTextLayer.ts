import type { TextLayer } from '../types/layer';

export const createTextLayer = (overrides: Partial<TextLayer> = {}): TextLayer => ({
  id: 'text',
  kind: 'text',
  align: 'center',
  color: '#ff0000',
  content: 'Hello',
  font: 'figtree',
  isBold: false,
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
