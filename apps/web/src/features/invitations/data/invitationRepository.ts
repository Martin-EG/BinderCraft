import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createInvitationRepository } from './createInvitationRepository';

export const invitationRepository = createInvitationRepository(getSupabaseClient);
