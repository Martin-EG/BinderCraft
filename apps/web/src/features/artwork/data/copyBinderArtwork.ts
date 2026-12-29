import type { Binder } from '@bindercraft/domain';

import { copyLeafArtwork } from './copyLeafArtwork';

export const copyBinderArtwork = (source: Binder, copy: Binder): Promise<void> =>
  copyLeafArtwork({
    binderId: source.id,
    copies: copy.leaves,
    sources: source.leaves,
  });
