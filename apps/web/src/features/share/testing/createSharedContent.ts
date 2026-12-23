import { createBinderRow } from '@features/binder/testing/createBinderRow';

import { testShared } from './sharedFixture';

export const createSharedContent = () => ({
  binder: createBinderRow(testShared.binder),
  cards: testShared.cards.map(({ photo, ...card }) => ({
    ...card,
    catalogCardId: null,
    catalogImageUrl: null,
    catalogLanguage: null,
    catalogProvider: null,
    photoAssetId: photo?.assetId ?? null,
    photoHorizontal: photo?.framing.horizontal ?? null,
    photoVertical: photo?.framing.vertical ?? null,
    photoZoom: photo?.framing.zoom ?? null,
  })),
  designs: testShared.designs.map(({ framing, ...design }) => ({
    ...design,
    ...framing,
    layers: undefined,
  })),
  previewUrls: testShared.previewUrls,
});
