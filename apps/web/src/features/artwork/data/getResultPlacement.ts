import type { CardDrift } from '../types/alignment';
import type { PagePicture } from '../types/artPrompt';
import type { LayerSettings } from '../types/layer';

interface Size {
  readonly height: number;
  readonly width: number;
}

const round = (value: number): number => Math.round(value * 100) / 100;

const getCoverScale = (source: Size, area: Size): number =>
  Math.max(area.width / source.width, area.height / source.height);

// The result shows the whole page picture, but a layer is placed relative to the art.
export const getResultPlacement = (
  { art, card, height, width }: Pick<PagePicture, 'art' | 'card' | 'height' | 'width'>,
  source: Size,
  drift: CardDrift | null = null,
): Pick<LayerSettings, 'scale' | 'x' | 'y'> => {
  const cover = getCoverScale(source, { height, width });
  const size = { height: source.height * cover, width: source.width * cover };
  const center = { x: width / 2, y: height / 2 };
  const toPlacement = (x: number, y: number, scale: number) => ({
    scale: round((cover / getCoverScale(source, art)) * scale * 100),
    x: round(((x - art.left) / art.width) * 100),
    y: round(((y - art.top) / art.height) * 100),
  });
  if (!drift) return toPlacement(center.x, center.y, 1);

  const cardCenter = {
    x: (card.left + card.right) / 2,
    y: (card.top + card.bottom) / 2,
  };
  const x = (center.x - cardCenter.x - drift.x) / drift.scale;
  const y = (center.y - cardCenter.y - drift.y) / drift.scale;
  const half = {
    height: size.height / drift.scale / 2,
    width: size.width / drift.scale / 2,
  };
  // Moving the picture can uncover a side of the art, so it grows from the card.
  const growth = Math.max(
    1,
    (cardCenter.x - art.left) / (half.width - x),
    (art.left + art.width - cardCenter.x) / (half.width + x),
    (cardCenter.y - art.top) / (half.height - y),
    (art.top + art.height - cardCenter.y) / (half.height + y),
  );
  const reach = Math.max(card.right - card.left, card.bottom - card.top) / 2;
  const errorBefore =
    Math.max(Math.abs(drift.x), Math.abs(drift.y)) + Math.abs(drift.scale - 1) * reach;
  if ((growth - 1) * reach >= errorBefore) return toPlacement(center.x, center.y, 1);
  return toPlacement(
    cardCenter.x + x * growth,
    cardCenter.y + y * growth,
    growth / drift.scale,
  );
};
