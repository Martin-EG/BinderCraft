import { afterEach, describe, expect, it } from 'vitest';

import { colorModeScript } from './colorModeScript';
import { COLOR_MODE_KEY } from './colorModeStore';

afterEach(() => {
  delete document.documentElement.dataset.colorMode;
  localStorage.clear();
});

describe('colorModeScript', () => {
  it('is safe to inline', () => {
    expect(colorModeScript).not.toContain('<');
    expect(() => new Function(colorModeScript)).not.toThrow();
  });

  it('restores the stored mode before rendering', () => {
    localStorage.setItem(COLOR_MODE_KEY, 'dark');
    new Function(colorModeScript)();

    expect(document.documentElement.dataset.colorMode).toBe('dark');
  });

  it('ignores an unknown stored value', () => {
    localStorage.setItem(COLOR_MODE_KEY, 'sepia');
    new Function(colorModeScript)();

    expect(document.documentElement.dataset.colorMode).toBeUndefined();
  });
});
