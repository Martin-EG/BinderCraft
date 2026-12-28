import { NO_MASK } from '../data/maskOptions';
import type { FaceDesign } from '../types/design';
import type { DesignImageLayer } from '../types/layer';

export const testDesign: FaceDesign = {
  id: 'design',
  faceId: 'leaf-0-front',
  assetId: 'asset',
  width: 300,
  height: 200,
  region: [
    { row: 0, column: 0 },
    { row: 0, column: 1 },
  ],
  gapMode: 'compensated',
  framing: { zoom: 150, horizontal: 25, vertical: 75 },
  layers: null,
  revision: 1,
};

export const testLayer: DesignImageLayer = {
  ...NO_MASK,
  id: 'layer',
  kind: 'image',
  assetId: 'image',
  name: 'art.png',
  width: 300,
  height: 200,
  x: 50,
  y: 50,
  scale: 100,
  rotation: 0,
  opacity: 100,
  pockets: null,
  isVisible: true,
  isLocked: false,
};
