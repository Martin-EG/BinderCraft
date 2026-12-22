import type { FaceDesign } from '../types/design';

export const listDesignAssets = ({ assetId, layers }: FaceDesign): string[] => [
  ...new Set([assetId, ...(layers ?? []).map((layer) => layer.assetId)]),
];
