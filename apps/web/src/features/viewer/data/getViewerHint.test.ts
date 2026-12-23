import { describe, expect, it } from 'vitest';

import { en } from '@i18n/en';

import { getViewerHint } from './getViewerHint';

describe('getViewerHint', () => {
  it.each([
    [false, false, /^Drag a page to turn it/],
    [false, true, /^Drag to move the view/],
    [true, false, /selected card.*turn the page/],
    [true, true, /selected card.*move the view/],
  ])('fits selection %s and zoom %s', (hasSelection, isZoomed, expected) => {
    expect(getViewerHint(en, { hasSelection, isZoomed })).toMatch(expected);
  });
});
