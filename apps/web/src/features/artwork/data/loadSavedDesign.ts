import type { SavedDesign } from '../types/design';
import { artworkStorage } from './artworkStorage';
import { designRepository } from './designRepository';

export const loadSavedDesign = async (
  binderId: string,
  designId: string,
): Promise<SavedDesign | null> => {
  const designs = await designRepository.list(binderId);
  const design = designs.find((candidate) => candidate.id === designId);
  if (!design) return null;
  return { design, original: await artworkStorage.downloadOriginal(design.assetId) };
};
