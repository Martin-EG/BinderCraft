import { expect, it } from 'vitest';

import { createPreviewUrl } from './createPreviewUrl';

it('names the binder and the picture, but not the owner or the token', () => {
  expect(createPreviewUrl('binder', 'asset')).toBe('/api/shared-preview/binder/asset');
});
