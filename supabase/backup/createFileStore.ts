import { createClient } from '@supabase/supabase-js';

import type { FileStore } from './types/sources';

const options = { auth: { autoRefreshToken: false, persistSession: false } };

export const createFileStore = (url: string, secretKey: string): FileStore => {
  const { storage } = createClient(url, secretKey, options);

  return {
    download: async ({ bucket, name }) => {
      const { data, error } = await storage.from(bucket).download(name);
      if (error) throw error;
      return new Uint8Array(await data.arrayBuffer());
    },
    upload: async ({ bucket, name, type }, bytes) => {
      const { error } = await storage
        .from(bucket)
        .upload(name, bytes, { contentType: type, upsert: true });
      if (error) throw error;
    },
  };
};
