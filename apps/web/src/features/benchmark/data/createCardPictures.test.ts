import { afterEach, describe, expect, it, vi } from 'vitest';

import { createCardPictures } from './createCardPictures';
import { drawBenchmarkCard } from './drawBenchmarkCard';

vi.mock('./drawBenchmarkCard', () => ({
  BENCHMARK_CARD: { width: 6, height: 8 },
  drawBenchmarkCard: vi.fn(),
}));

const cards = ['a', 'b'].map((id) => ({
  id,
  name: id,
  setName: 'Set',
  collectorNumber: id,
}));

const stubCanvas = (context: object | null, blob: Blob | null) => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
  HTMLCanvasElement.prototype.toBlob = (done) => done(blob);
};

const original = HTMLCanvasElement.prototype.toBlob;

afterEach(() => {
  HTMLCanvasElement.prototype.toBlob = original;
  vi.restoreAllMocks();
});

describe('createCardPictures', () => {
  it('draws one picture for each card and reports progress', async () => {
    stubCanvas({}, new Blob(['picture']));
    let count = 0;
    URL.createObjectURL = vi.fn(() => `blob:${(count += 1)}`);
    const onProgress = vi.fn();

    await expect(createCardPictures(cards, onProgress)).resolves.toEqual({
      a: 'blob:1',
      b: 'blob:2',
    });
    expect(drawBenchmarkCard).toHaveBeenCalledTimes(2);
    expect(onProgress).toHaveBeenLastCalledWith(2);
  });

  it('fails without a canvas', async () => {
    stubCanvas(null, null);

    await expect(createCardPictures(cards, vi.fn())).rejects.toThrow('Canvas');
  });

  it('fails when a picture cannot be encoded', async () => {
    stubCanvas({}, null);

    await expect(createCardPictures(cards, vi.fn())).rejects.toThrow('picture');
  });
});
