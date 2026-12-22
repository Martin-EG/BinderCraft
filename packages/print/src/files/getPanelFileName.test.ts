import { describe, expect, it } from 'vitest';

import { getPanelFileName } from './getPanelFileName';

describe('getPanelFileName', () => {
  it('identifies the leaf, face, row and column', () => {
    expect(getPanelFileName(2, 'back', { row: 0, column: 2 })).toBe(
      'leaf-02-back-row-1-column-3.png',
    );
  });
});
