import type { ArtworkSource } from '../types/source';
import { loadBinderArtwork } from './loadBinderArtwork';

export const accountArtworkSource: ArtworkSource = {
  loadArtwork: (binderId) => loadBinderArtwork(binderId),
};
