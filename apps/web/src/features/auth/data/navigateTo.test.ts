import { describe, expect, it, vi } from 'vitest';

import { navigateTo } from './navigateTo';

describe('navigateTo', () => {
  it('loads the page again', () => {
    const assign = vi.fn();
    navigateTo('/login', { assign } as unknown as Location);

    expect(assign).toHaveBeenCalledExactlyOnceWith('/login');
  });
});
