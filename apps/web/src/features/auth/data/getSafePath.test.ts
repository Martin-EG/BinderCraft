import { describe, expect, it } from 'vitest';

import { getSafePath } from './getSafePath';

describe('getSafePath', () => {
  it('keeps paths inside the app', () => {
    expect(getSafePath('/binders/1?view=2#top')).toBe('/binders/1?view=2#top');
  });

  it.each([
    null,
    undefined,
    '',
    'https://evil.test',
    '//evil.test',
    '/\\evil.test',
    '/\t/evil.test',
    '/.//evil.test',
    'javascript:alert(1)',
  ])('replaces %j', (path) => {
    expect(getSafePath(path)).toBe('/binders');
  });
});
