import { expect, it } from 'vitest';

import { en } from '@i18n/en';

import { getPocketLabel } from './getPocketLabel';

it.each([
  [{ cardName: 'Mossfang', hasArtwork: true }, 'Pocket 2, Mossfang'],
  [{ cardName: null, hasArtwork: true }, 'Pocket 2, artwork'],
  [{ cardName: null, hasArtwork: false }, 'Pocket 2, empty'],
])('describes %o', (content, label) => {
  expect(getPocketLabel(en, { ...content, number: 2 })).toBe(label);
});
