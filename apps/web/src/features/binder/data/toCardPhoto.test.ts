import { expect, it } from 'vitest';

import { toCardPhoto } from './toCardPhoto';

it('reads a photo only when the card has one', () => {
  const columns = {
    photoAssetId: 'asset',
    photoHorizontal: 40,
    photoVertical: 60,
    photoZoom: 150,
  };

  expect(toCardPhoto(columns)).toEqual({
    assetId: 'asset',
    framing: { zoom: 150, horizontal: 40, vertical: 60 },
  });
  expect(toCardPhoto({ ...columns, photoAssetId: null })).toBeUndefined();
});
