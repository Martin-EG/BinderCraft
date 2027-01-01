import { describe, expect, it, vi } from 'vitest';

import { BENCHMARK_CARD, drawBenchmarkCard } from './drawBenchmarkCard';

const createContext = () => ({
  fillRect: vi.fn(),
  fillText: vi.fn(),
  fillStyle: '',
  font: '',
  textAlign: '',
});

describe('drawBenchmarkCard', () => {
  it('covers the card and writes its number', () => {
    const context = createContext();

    drawBenchmarkCard(context as unknown as CanvasRenderingContext2D, 4);

    expect(context.fillRect).toHaveBeenCalledTimes(24 * 33);
    expect(context.fillText).toHaveBeenCalledWith(
      '5',
      BENCHMARK_CARD.width / 2,
      BENCHMARK_CARD.height / 2,
    );
  });
});
