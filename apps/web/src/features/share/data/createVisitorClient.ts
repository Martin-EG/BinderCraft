import type { SupabaseClient } from '@supabase/supabase-js';

import { createAnonymousClient } from '@features/auth/data/createAnonymousClient';

export const createVisitorClient = (token: string): SupabaseClient =>
  createAnonymousClient({ 'x-share-token': token });
