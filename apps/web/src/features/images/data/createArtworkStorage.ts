import type { SupabaseClient } from '@supabase/supabase-js';

import { removeMetadata } from '@bindercraft/images';

import type { ArtworkStorage } from '../types/storage';
import { removeAllAssets } from './removeAllAssets';
import { uploadImage } from './uploadImage';

const BUCKET = 'artwork';
const PREVIEW_URL_SECONDS = 3600;

export const createArtworkStorage = (getClient: () => SupabaseClient): ArtworkStorage => {
  const getBucket = () => getClient().storage.from(BUCKET);

  const getUserId = async () => {
    const { data, error } = await getClient().auth.getSession();
    if (error) throw error;
    if (!data.session) throw new Error('Authentication required');
    return data.session.user.id;
  };

  const getPaths = async (assetId: string) => {
    const folder = `${await getUserId()}/${assetId}`;
    return { original: `${folder}/original`, preview: `${folder}/preview` };
  };

  return {
    copy: async (assetId, newAssetId) => {
      const source = await getPaths(assetId);
      const target = await getPaths(newAssetId);
      const results = await Promise.all([
        getBucket().copy(source.original, target.original),
        getBucket().copy(source.preview, target.preview),
      ]);
      results.forEach(({ error }) => {
        if (error) throw error;
      });
    },
    copyPreview: async (assetId, newAssetId) => {
      const source = await getPaths(assetId);
      const target = await getPaths(newAssetId);
      const { error } = await getBucket().copy(source.preview, target.preview);
      if (error) throw error;
    },
    downloadOriginal: async (assetId) => {
      const { original } = await getPaths(assetId);
      const { data, error } = await getBucket().download(original);
      if (error) throw error;
      return new File([data], 'original', { type: data.type });
    },
    getPreviewUrls: async (assetIds) => {
      if (assetIds.length === 0) return {};
      const paths = await Promise.all(assetIds.map(getPaths));
      const { data, error } = await getBucket().createSignedUrls(
        paths.map(({ preview }) => preview),
        PREVIEW_URL_SECONDS,
      );
      if (error) throw error;
      return Object.fromEntries(
        data.flatMap(({ signedUrl }, index) => {
          const assetId = assetIds[index];
          return assetId && signedUrl ? [[assetId, signedUrl]] : [];
        }),
      );
    },
    remove: async (assetIds) => {
      if (assetIds.length === 0) return;
      const paths = await Promise.all(assetIds.map(getPaths));
      const { error } = await getBucket().remove(
        paths.flatMap(({ original, preview }) => [original, preview]),
      );
      if (error) throw error;
    },
    removeAll: async () => removeAllAssets(getBucket(), await getUserId()),
    upload: async (assetId, files) => {
      const original = await removeMetadata(files.original);
      // Waiting for both lets the caller remove everything that was stored after a failure.
      const results = await Promise.allSettled([
        uploadImage(getClient(), assetId, 'original', original),
        uploadImage(getClient(), assetId, 'preview', files.preview),
      ]);
      results.forEach((result) => {
        if (result.status === 'rejected') throw result.reason;
      });
    },
    uploadPreview: (assetId, file) => uploadImage(getClient(), assetId, 'preview', file),
  };
};
