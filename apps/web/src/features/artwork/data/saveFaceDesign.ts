import type { CropPlan } from '@bindercraft/geometry';
import { RevisionConflictError } from '@features/binder/data/RevisionConflictError';

import type { DesignLayout, SavedDesign } from '../types/design';
import type { DesignLayer, EditedLayer } from '../types/layer';
import { artworkUploads } from './artworkUploads';
import { createPreview } from './createPreview';
import { designRepository } from './designRepository';
import { discardAsset } from './discardAsset';
import { listDesignAssets } from './listDesignAssets';
import { listImageLayers } from './listImageLayers';
import { loadTextFonts } from './loadTextFonts';
import { previewUploads } from './previewUploads';
import { renderMaster } from './renderMaster';

export interface SaveDesignInput {
  readonly designId: string;
  readonly faceId: string;
  readonly layers: readonly EditedLayer[];
  readonly layout: DesignLayout;
  readonly plan: Pick<CropPlan, 'masterMm' | 'masterPixels'>;
  readonly saved: SavedDesign | null;
}

const FULL_FRAMING = { horizontal: 50, vertical: 50, zoom: 100 };

const uploadLayer = async (layer: EditedLayer): Promise<DesignLayer> => {
  if (layer.kind !== 'image') return layer;
  const { image, ...state } = layer;
  return {
    ...state,
    assetId: await artworkUploads.upload(image),
    height: image.source.height,
    width: image.source.width,
  };
};

export const saveFaceDesign = async ({
  designId,
  faceId,
  layers,
  layout: { gapMode, region },
  plan,
  saved,
}: SaveDesignInput): Promise<SavedDesign> => {
  const uploaded: DesignLayer[] = [];
  await loadTextFonts(layers);
  for (const layer of layers) uploaded.push(await uploadLayer(layer));

  const content = {
    ...plan.masterPixels,
    faceId,
    framing: FULL_FRAMING,
    gapMode,
    id: designId,
    layers: uploaded,
    region,
    revision: saved?.design.revision ?? 0,
  };
  const assetId = await previewUploads.upload(JSON.stringify(content), () =>
    createPreview(
      renderMaster(
        layers.filter(({ isVisible }) => isVisible),
        plan,
      ),
    ),
  );
  const previousAssets = saved ? listDesignAssets(saved.design) : [];

  try {
    const design = await designRepository.save({ ...content, assetId });
    const currentAssets = listDesignAssets(design);
    const unused = previousAssets.filter((id) => !currentAssets.includes(id));
    await Promise.all(unused.map(discardAsset));
    return { design, layers };
  } catch (error) {
    // Other failures may hide a completed save that already uses these files.
    if (error instanceof RevisionConflictError) {
      const assets = listImageLayers(uploaded);
      const rejected = listImageLayers(layers).filter(
        (_, index) => !previousAssets.includes(assets[index]?.assetId ?? ''),
      );
      await Promise.all(rejected.map(({ image }) => artworkUploads.discard(image.file)));
      await previewUploads.discard();
    }
    throw error;
  }
};
