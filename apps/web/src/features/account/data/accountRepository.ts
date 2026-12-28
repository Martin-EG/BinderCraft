import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createAccountRepository } from './createAccountRepository';

export const accountRepository = createAccountRepository(getSupabaseClient);
