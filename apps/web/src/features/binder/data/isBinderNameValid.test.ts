import { describe, expect, it } from 'vitest';

import { isBinderNameValid } from './isBinderNameValid';

describe('isBinderNameValid', () => {
  it('follows the domain name rule', () => {
    expect(isBinderNameValid('Favorites')).toBe(true);
    expect(isBinderNameValid('  ')).toBe(false);
  });
});
