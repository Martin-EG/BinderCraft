import { artworkStorage } from '@features/artwork/data/artworkStorage';

import { createPhotoUrlLoader } from './createPhotoUrlLoader';

export const loadPhotoUrls = createPhotoUrlLoader(artworkStorage);
