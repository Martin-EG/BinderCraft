import { afterEach, describe, expect, it, vi } from 'vitest';

import { COLOR_MODE_KEY, colorModeStore } from './colorModeStore';

afterEach(() => {
  delete document.documentElement.dataset.colorMode;
  localStorage.clear();
});

describe('colorModeStore', () => {
  it('uses the system preference by default', () => {
    expect(colorModeStore.getSnapshot()).toBe('light');
  });

  it('applies, persists and announces a chosen mode', () => {
    const listener = vi.fn();
    const unsubscribe = colorModeStore.subscribe(listener);

    colorModeStore.set('dark');
    unsubscribe();
    colorModeStore.set('light');

    expect(listener).toHaveBeenCalledTimes(1);
    expect(colorModeStore.getSnapshot()).toBe('light');
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe('light');
  });
});
