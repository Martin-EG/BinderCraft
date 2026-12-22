import { describe, expect, it } from 'vitest';

import { artworkKeys } from './artworkKeys';

describe('artworkKeys', () => {
  it('separates previews from editable designs', () => {
    expect(artworkKeys.binder('id')).not.toEqual(artworkKeys.saved('id'));
  });
});
