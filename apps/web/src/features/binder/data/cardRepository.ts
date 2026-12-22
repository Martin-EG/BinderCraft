import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createCloudCardRepository } from './createCloudCardRepository';

export const cardRepository = createCloudCardRepository(getSupabaseClient);
