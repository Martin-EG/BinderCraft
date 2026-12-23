import { buildBinder } from '@bindercraft/domain/testing';
import { testDesign } from '@features/artwork/testing/designFixture';
import { photoCard } from '@features/binder/testing/photoCard';

import type { SharedBinder } from '../types/share';

export const testToken = 'a1'.repeat(32);

export const testShared: SharedBinder = {
  binder: buildBinder([{ front: [[1, 0, photoCard.id]] }, {}]),
  cards: [photoCard],
  designs: [testDesign],
  previewUrls: { asset: 'https://files/asset', 'photo-asset': 'https://files/photo' },
};
