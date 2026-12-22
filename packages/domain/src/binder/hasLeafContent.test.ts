import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { hasLeafContent } from './hasLeafContent';

describe('hasLeafContent', () => {
  it.each([
    [{}, false],
    [{ front: [[0, 0, 'card']] as const }, true],
    [{ back: [[0, 0, 'card']] as const }, true],
  ])('inspects both faces of %j', (content, expected) => {
    const leaf = buildBinder([content]).leaves[0];

    expect(leaf && hasLeafContent(leaf)).toBe(expected);
  });
});
