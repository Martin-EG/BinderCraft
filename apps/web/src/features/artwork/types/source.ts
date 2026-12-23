import type { FaceArtwork } from './design';

export interface ArtworkSource {
  readonly loadArtwork: (binderId: string) => Promise<FaceArtwork[]>;
}
