import { describe, expect, it } from 'vitest';

import { theme } from './theme';

describe('theme', () => {
  it('exposes mode-independent color references', () => {
    const references = Object.values(theme.colors).flatMap((group) =>
      Object.values(group),
    );

    expect(references.every((reference) => reference.startsWith('var(--color-'))).toBe(
      true,
    );
  });
});
