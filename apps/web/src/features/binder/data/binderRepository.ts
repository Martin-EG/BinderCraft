import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createCloudBinderRepository } from './createCloudBinderRepository';

export const binderRepository = createCloudBinderRepository(getSupabaseClient);
