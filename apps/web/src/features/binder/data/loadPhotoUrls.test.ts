import { expect, it } from 'vitest';

import { loadPhotoUrls } from './loadPhotoUrls';

it('loads links from private storage', async () => {
  expect(await loadPhotoUrls(['photo'])).toEqual({ photo: 'https://files/photo' });
});
