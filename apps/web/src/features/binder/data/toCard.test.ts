import { expect, it } from 'vitest';

import { photoCard } from '../testing/photoCard';
import { toCard } from './toCard';

it('builds a card from flat columns', () => {
  const { photo, ...details } = photoCard;
  const row = {
    ...details,
    catalogCardId: null,
    catalogImageUrl: null,
    catalogLanguage: null,
    catalogProvider: null,
    photoAssetId: photo.assetId,
    photoHorizontal: 40,
    photoVertical: 60,
    photoZoom: 150,
  };

  expect(toCard(row)).toEqual(photoCard);
  expect(() => toCard({ ...row, photoZoom: 5 })).toThrow();
});
