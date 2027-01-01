import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createModerationRepository } from './createModerationRepository';

export const moderationRepository = createModerationRepository(getSupabaseClient);
