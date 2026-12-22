import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createBinderArchive } from './createBinderArchive';

export const binderArchive = createBinderArchive(getSupabaseClient);
