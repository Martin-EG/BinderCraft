import type { Card } from '@bindercraft/domain';

export interface CardSource {
  readonly loadCards: () => Promise<Card[]>;
  readonly loadPhotoUrls: (
    assetIds: readonly string[],
  ) => Promise<Readonly<Record<string, string>>>;
}
