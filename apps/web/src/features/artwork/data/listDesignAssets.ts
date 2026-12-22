import type { FaceDesign } from '../types/design';
import { listImageLayers } from './listImageLayers';

export const listDesignAssets = ({ assetId, layers }: FaceDesign): string[] => [
  ...new Set([assetId, ...listImageLayers(layers ?? []).map((layer) => layer.assetId)]),
];
