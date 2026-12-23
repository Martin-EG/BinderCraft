import type { CardDrift, GrayImage } from '../types/alignment';
import type { PagePicture } from '../types/artPrompt';
import { getMatchScore } from './getMatchScore';
import { readGrayImage } from './readGrayImage';

type SizedImage = HTMLCanvasElement | HTMLImageElement | ImageBitmap;

interface Match extends CardDrift {
  readonly score: number;
}

interface Search {
  readonly cardWidth: number;
  readonly reach: number;
  readonly scales: readonly number[];
  readonly start: CardDrift;
}

// This part of a card has its illustration. The name and text boxes are outside it.
const SAMPLE = { bottom: 0.6, left: 0.12, right: 0.88, top: 0.14 };
const MIN_SCORE = 0.6;
const NO_DRIFT: CardDrift = { scale: 1, x: 0, y: 0 };
const COARSE_SCALES = [0.88, 0.91, 0.94, 0.97, 1, 1.03, 1.06, 1.09, 1.12];
const COARSE = { cardWidth: 64, reach: 9 };
// Each pass uses a larger copy, so the match becomes more exact.
const REFINEMENTS = [
  { cardWidth: 192, reach: 4, steps: [-0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03] },
  { cardWidth: 448, reach: 4, steps: [-0.02, -0.01, 0, 0.01, 0.02] },
];

const readResult = (
  result: SizedImage,
  { height, width }: Pick<PagePicture, 'height' | 'width'>,
  ratio: number,
): GrayImage => {
  const cover = Math.max(width / result.width, height / result.height);
  const area = { height: height / cover, width: width / cover };
  return readGrayImage(
    result,
    {
      ...area,
      left: (result.width - area.width) / 2,
      top: (result.height - area.height) / 2,
    },
    { height: height * ratio, width: width * ratio },
  );
};

const search = (
  card: SizedImage,
  result: SizedImage,
  picture: Pick<PagePicture, 'card' | 'height' | 'width'>,
  { cardWidth, reach, scales, start }: Search,
): Match => {
  const place = picture.card;
  const size = { height: place.bottom - place.top, width: place.right - place.left };
  const ratio = cardWidth / size.width;
  const image = readResult(result, picture, ratio);
  const area = {
    height: (SAMPLE.bottom - SAMPLE.top) * card.height,
    left: SAMPLE.left * card.width,
    top: SAMPLE.top * card.height,
    width: (SAMPLE.right - SAMPLE.left) * card.width,
  };
  let best: Match = { ...NO_DRIFT, score: -1 };

  for (const scale of scales) {
    const patch = readGrayImage(card, area, {
      height: (SAMPLE.bottom - SAMPLE.top) * size.height * scale * ratio,
      width: (SAMPLE.right - SAMPLE.left) * size.width * scale * ratio,
    });
    const originX =
      (place.left + size.width * (0.5 + (SAMPLE.left - 0.5) * scale)) * ratio;
    const originY =
      (place.top + size.height * (0.5 + (SAMPLE.top - 0.5) * scale)) * ratio;
    const centerX = Math.round(originX + start.x * ratio);
    const centerY = Math.round(originY + start.y * ratio);
    for (let top = centerY - reach; top <= centerY + reach; top += 1) {
      for (let left = centerX - reach; left <= centerX + reach; left += 1) {
        const score = getMatchScore(patch, image, left, top);
        if (score > best.score) {
          best = {
            scale,
            score,
            x: (left - originX) / ratio,
            y: (top - originY) / ratio,
          };
        }
      }
    }
  }
  return best;
};

export const findCardDrift = (
  card: SizedImage,
  result: SizedImage,
  picture: Pick<PagePicture, 'card' | 'height' | 'width'>,
): CardDrift | null => {
  const rough = search(card, result, picture, {
    ...COARSE,
    scales: COARSE_SCALES,
    start: NO_DRIFT,
  });
  if (rough.score < MIN_SCORE) return null;
  const { scale, x, y } = REFINEMENTS.reduce<Match>(
    (start, { steps, ...pass }) =>
      search(card, result, picture, {
        ...pass,
        scales: steps.map((step) => start.scale + step),
        start,
      }),
    rough,
  );
  return { scale, x, y };
};
