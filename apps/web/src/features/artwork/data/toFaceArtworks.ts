import type { FaceArtwork, FaceDesign } from '../types/design';

export const toFaceArtworks = (
  designs: readonly FaceDesign[],
  urls: Readonly<Record<string, string>>,
): FaceArtwork[] =>
  designs.map((design) => {
    const previewUrl = urls[design.assetId];
    if (!previewUrl) throw new Error('Artwork preview is missing');
    return { design, previewUrl };
  });
