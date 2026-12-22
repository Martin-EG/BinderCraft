import type { FaceDesign } from '../types/design';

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
  revision: 1,
};
