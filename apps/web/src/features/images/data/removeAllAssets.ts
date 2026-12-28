import type { SupabaseClient } from '@supabase/supabase-js';

type Bucket = Pick<ReturnType<SupabaseClient['storage']['from']>, 'list' | 'remove'>;

const PAGE_SIZE = 100;

export const removeAllAssets = async (bucket: Bucket, userId: string): Promise<void> => {
  for (;;) {
    const { data: assets, error } = await bucket.list(userId, { limit: PAGE_SIZE });
    if (error) throw error;
    if (assets.length === 0) return;

    const { data: removed, error: removeError } = await bucket.remove(
      assets.flatMap(({ name }) => [
        `${userId}/${name}/original`,
        `${userId}/${name}/preview`,
      ]),
    );
    if (removeError) throw removeError;
    if (removed.length === 0) throw new Error('Stored files could not be removed');
  }
};
