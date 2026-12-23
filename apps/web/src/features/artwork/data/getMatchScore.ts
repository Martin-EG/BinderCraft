import type { GrayImage } from '../types/alignment';

const NO_MATCH = -1;

// Correlation ignores brightness and contrast, which image tools often change.
export const getMatchScore = (
  patch: GrayImage,
  image: GrayImage,
  left: number,
  top: number,
): number => {
  const isInside =
    left >= 0 &&
    top >= 0 &&
    left + patch.width <= image.width &&
    top + patch.height <= image.height;
  if (!isInside) return NO_MATCH;

  let patchSum = 0;
  let imageSum = 0;
  let patchSquares = 0;
  let imageSquares = 0;
  let products = 0;
  for (let row = 0; row < patch.height; row += 1) {
    const patchRow = row * patch.width;
    const imageRow = (top + row) * image.width + left;
    for (let column = 0; column < patch.width; column += 1) {
      const first = patch.pixels[patchRow + column] ?? 0;
      const second = image.pixels[imageRow + column] ?? 0;
      patchSum += first;
      imageSum += second;
      patchSquares += first * first;
      imageSquares += second * second;
      products += first * second;
    }
  }

  const count = patch.width * patch.height;
  const patchSpread = patchSquares - (patchSum * patchSum) / count;
  const imageSpread = imageSquares - (imageSum * imageSum) / count;
  // A plain area has no shapes to compare.
  if (patchSpread < count || imageSpread < count) return NO_MATCH;
  return (
    (products - (patchSum * imageSum) / count) / Math.sqrt(patchSpread * imageSpread)
  );
};
