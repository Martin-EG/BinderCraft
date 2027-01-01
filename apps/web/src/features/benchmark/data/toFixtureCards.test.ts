import { describe, expect, it } from 'vitest';

import { createBenchmarkBinder } from './createBenchmarkBinder';
import { toFixtureCards } from './toFixtureCards';

describe('toFixtureCards', () => {
  it('serves the cards and pictures from memory', async () => {
    const fixture = { ...createBenchmarkBinder(1), pictures: { a: 'blob:a' } };
    const source = toFixtureCards(fixture);

    await expect(source.loadCards()).resolves.toEqual(fixture.cards);
    await expect(source.loadPhotoUrls([])).resolves.toEqual({ a: 'blob:a' });
  });
});
