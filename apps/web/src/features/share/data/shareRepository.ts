import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createShareRepository } from './createShareRepository';

export const shareRepository = createShareRepository(getSupabaseClient);
