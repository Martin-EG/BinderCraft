import type { FillLayer, TextLayer } from '../types/layer';

const DEFAULT_FILL_COLOR = '#2f4bd0';
const DEFAULT_TEXT_COLOR = '#111829';

const createState = (id: string) => ({
  id,
  isLocked: false,
  isVisible: true,
  name: '',
  opacity: 100,
  pockets: null,
  rotation: 0,
  scale: 100,
  x: 50,
  y: 50,
});

export const createFillLayer = (id: string): FillLayer => ({
  ...createState(id),
  color: DEFAULT_FILL_COLOR,
  kind: 'fill',
});

export const createTextLayer = (id: string, content: string): TextLayer => ({
  ...createState(id),
  align: 'center',
  color: DEFAULT_TEXT_COLOR,
  content,
  font: 'bricolage',
  isBold: true,
  kind: 'text',
});
