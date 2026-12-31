import { createClient, isAuthApiError } from '@supabase/supabase-js';

import { readKey } from './readKey';
import type { StoreServices } from './types/services';

const BUCKET = 'artwork';
const SERVER_ERROR = 500;
const options = { auth: { autoRefreshToken: false, persistSession: false } };

export const createServices = (
  settings: Readonly<Record<string, string | undefined>>,
): StoreServices => {
  const url = settings.SUPABASE_URL ?? '';
  const secretKey = readKey(
    settings,
    'SUPABASE_SECRET_KEYS',
    'SUPABASE_SERVICE_ROLE_KEY',
  );
  const publicKey = readKey(settings, 'SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
  const service = createClient(url, secretKey, options);

  return {
    getUserId: async (token) => {
      const { data, error } = await service.auth.getUser(token);
      if (!error) return data.user.id;
      if (isAuthApiError(error) && error.status < SERVER_ERROR) return null;
      throw error;
    },
    hasSpace: async (token) => {
      const headers = { Authorization: `Bearer ${token}` };
      const account = createClient(url, publicKey, { ...options, global: { headers } });
      const { data, error } = await account.rpc('get_account_usage');
      if (error) throw error;
      return data.storageBytes.used < data.storageBytes.limit;
    },
    store: async (path, { bytes, type }) => {
      const { error } = await service.storage
        .from(BUCKET)
        .upload(path, bytes, { contentType: type });
      if (error) throw error;
    },
  };
};
