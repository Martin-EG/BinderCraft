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

  it('exposes opacity tokens as fractions between zero and one', () => {
    const values = Object.values(theme.opacity);

    expect(values.every((value) => value > 0 && value < 1)).toBe(true);
  });
});
