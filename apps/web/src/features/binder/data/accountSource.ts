import { loadBinderArtwork } from '@features/artwork/data/loadBinderArtwork';

import type { BinderSource } from '../types/source';
import { cardRepository } from './cardRepository';
import { loadPhotoUrls } from './loadPhotoUrls';

export const accountSource: BinderSource = {
  loadArtwork: (binderId) => loadBinderArtwork(binderId),
  loadCards: () => cardRepository.list(),
  loadPhotoUrls: (assetIds) => loadPhotoUrls(assetIds),
};
