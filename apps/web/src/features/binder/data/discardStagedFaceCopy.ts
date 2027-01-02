import { listDesignAssets } from '@features/artwork/data/listDesignAssets';
import type { FaceDesign } from '@features/artwork/types/design';
import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';
import { discardAsset } from '@features/images/data/discardAsset';

export const discardStagedFaceCopy = async (
  faceId: string,
  designs: readonly FaceDesign[],
): Promise<void> => {
  const { data, error } = await getSupabaseClient().rpc('discard_staged_face_copy', {
    copy_face: faceId,
  });
  if (error) throw error;
  if (data === true)
    await Promise.all(
      designs.flatMap(listDesignAssets).map((assetId) => discardAsset(assetId)),
    );
};
