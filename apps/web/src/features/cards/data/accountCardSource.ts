import type { CardSource } from '../types/source';
import { cardRepository } from './cardRepository';
import { loadPhotoUrls } from './loadPhotoUrls';

export const accountCardSource: CardSource = {
  loadCards: () => cardRepository.list(),
  loadPhotoUrls: (assetIds) => loadPhotoUrls(assetIds),
};
