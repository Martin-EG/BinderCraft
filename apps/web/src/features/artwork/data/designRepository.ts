import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createDesignRepository } from './createDesignRepository';

export const designRepository = createDesignRepository(getSupabaseClient);
