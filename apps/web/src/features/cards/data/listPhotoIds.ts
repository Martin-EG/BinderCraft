import type { Card } from '@bindercraft/domain';

export const listPhotoIds = (cards: readonly Pick<Card, 'photo'>[]): string[] =>
  cards.flatMap(({ photo }) => (photo ? [photo.assetId] : []));
