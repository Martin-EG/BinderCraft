import type { Card } from '@bindercraft/domain';
import type { FaceArtwork } from '@features/artwork/types/design';

export interface BinderSource {
  readonly loadArtwork: (binderId: string) => Promise<FaceArtwork[]>;
  readonly loadCards: () => Promise<Card[]>;
  readonly loadPhotoUrls: (
    assetIds: readonly string[],
  ) => Promise<Readonly<Record<string, string>>>;
}
