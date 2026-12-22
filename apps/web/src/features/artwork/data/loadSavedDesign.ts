import type { PageFace } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';

import type { DesignFiles } from '../types/design';
import { artworkUploads } from './artworkUploads';
import { designRepository } from './designRepository';
import { downloadOriginals } from './downloadOriginals';
import { getDesignLayers } from './getDesignLayers';

export interface SavedDesignAddress {
  readonly binderId: string;
  readonly designId: string;
  readonly face: PageFace;
  readonly geometry: PocketGridGeometry;
}

export const loadSavedDesign = async ({
  binderId,
  designId,
  face,
  geometry,
}: SavedDesignAddress): Promise<DesignFiles | null> => {
  const designs = await designRepository.list(binderId);
  const design = designs.find((candidate) => candidate.id === designId);
  if (!design) return null;

  const layers = getDesignLayers(design, face, geometry);
  const originals = await downloadOriginals(layers);
  Object.entries(originals).forEach(([assetId, file]) =>
    artworkUploads.register(file, assetId),
  );
  return { design, layers, originals };
};
