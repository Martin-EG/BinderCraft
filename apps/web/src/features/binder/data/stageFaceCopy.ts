import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

export const stageFaceCopy = async (
  targetId: string,
  copyId: string,
  targetArtwork: Readonly<Record<string, number>>,
): Promise<void> => {
  const { error } = await getSupabaseClient().rpc('stage_face_copy', {
    target_artwork: targetArtwork,
    target_face: targetId,
    copy_face: copyId,
  });
  if (error) throw error;
};
