import type { Card } from '@bindercraft/domain';

import { BENCHMARK_CARD, drawBenchmarkCard } from './drawBenchmarkCard';

export const createCardPictures = async (
  cards: readonly Card[],
  onProgress: (done: number) => void,
): Promise<Readonly<Record<string, string>>> => {
  const canvas = document.createElement('canvas');
  canvas.width = BENCHMARK_CARD.width;
  canvas.height = BENCHMARK_CARD.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  const urls: Record<string, string> = {};

  for (const [index, { id }] of cards.entries()) {
    drawBenchmarkCard(context, index);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.9),
    );
    if (!blob) throw new Error('The card picture could not be created');
    urls[id] = URL.createObjectURL(blob);
    onProgress(index + 1);
  }
  return urls;
};
