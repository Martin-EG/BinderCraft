import type { PagePicture } from '../types/artPrompt';
import type { LayerSettings } from '../types/layer';

const round = (value: number): number => Math.round(value * 100) / 100;

const getCoverScale = (
  source: { readonly height: number; readonly width: number },
  area: { readonly height: number; readonly width: number },
): number => Math.max(area.width / source.width, area.height / source.height);

// The result shows the whole page picture, but a layer is placed relative to the art.
export const getResultPlacement = (
  { art, height, width }: Pick<PagePicture, 'art' | 'height' | 'width'>,
  source: { readonly height: number; readonly width: number },
): Pick<LayerSettings, 'scale' | 'x' | 'y'> => ({
  scale: round(
    (getCoverScale(source, { height, width }) / getCoverScale(source, art)) * 100,
  ),
  x: round(((width / 2 - art.left) / art.width) * 100),
  y: round(((height / 2 - art.top) / art.height) * 100),
});
