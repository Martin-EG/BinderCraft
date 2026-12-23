import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';

import { createArtworkStorage } from './createArtworkStorage';

export const artworkStorage = createArtworkStorage(getSupabaseClient);
