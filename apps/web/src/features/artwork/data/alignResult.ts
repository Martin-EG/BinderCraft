import type { PagePicture } from '../types/artPrompt';
import type { LayerSettings } from '../types/layer';
import { findCardDrift } from './findCardDrift';
import { getResultPlacement } from './getResultPlacement';
import { loadRemoteImage } from './loadRemoteImage';

export const alignResult = async (
  picture: PagePicture,
  source: ImageBitmap,
): Promise<Pick<LayerSettings, 'scale' | 'x' | 'y'>> => {
  try {
    const card = await loadRemoteImage(picture.url);
    return getResultPlacement(picture, source, findCardDrift(card, source, picture));
  } catch {
    // The picture is still useful when the card image cannot be loaded or read.
    return getResultPlacement(picture, source);
  }
};
