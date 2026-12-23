import { artworkStorage } from '@features/images/data/artworkStorage';

import { createPhotoUrlLoader } from './createPhotoUrlLoader';

export const loadPhotoUrls = createPhotoUrlLoader(artworkStorage);
