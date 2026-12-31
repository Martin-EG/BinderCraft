export const PREVIEW_PATH = '/api/shared-preview';

export const createPreviewUrl = (binderId: string, assetId: string): string =>
  `${PREVIEW_PATH}/${binderId}/${assetId}`;
