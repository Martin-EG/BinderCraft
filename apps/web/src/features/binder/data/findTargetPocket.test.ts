import { describe, expect, it } from 'vitest';

import { findTargetPocket } from './findTargetPocket';

const createAddress = (column: number) => ({ faceId: 'a', position: { column, row: 0 } });
const createPockets = (contents: readonly ('art' | 'card' | 'empty')[]) =>
  contents.map((content, column) => ({
    address: createAddress(column),
    hasArtwork: content === 'art',
    hasCard: content === 'card',
  }));

describe('findTargetPocket', () => {
  it.each([
    ['the first empty pocket', ['card', 'empty', 'empty'], null, 1],
    ['the chosen pocket', ['empty', 'empty', 'empty'], 2, 2],
    ['the pocket after a filled one', ['empty', 'card', 'empty'], 1, 2],
    ['an earlier pocket after the last one', ['empty', 'card', 'card'], 2, 0],
    ['a pocket without art', ['card', 'art', 'empty'], 0, 2],
    ['a chosen pocket with art', ['empty', 'art', 'empty'], 1, 1],
  ] as const)('finds %s', (_, contents, chosen, expected) => {
    const address = chosen === null ? null : createAddress(chosen);
    expect(findTargetPocket(createPockets(contents), address)).toEqual(
      createAddress(expected),
    );
  });

  it('starts again on another page', () => {
    const otherPage = { faceId: 'b', position: { column: 1, row: 0 } };
    expect(findTargetPocket(createPockets(['empty', 'empty']), otherPage)).toEqual(
      createAddress(0),
    );
  });

  it('finds nothing on a full page', () => {
    expect(findTargetPocket(createPockets(['card', 'art']), null)).toBeNull();
  });
});
