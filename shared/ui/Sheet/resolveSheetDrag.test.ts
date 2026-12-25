import { describe, expect, it } from 'vitest';

import { resolveSheetDrag } from './resolveSheetDrag';

describe('resolveSheetDrag', () => {
  it.each([
    ['stay', { canExpand: true, distance: 20, isExpanded: false }],
    ['close', { canExpand: true, distance: 80, isExpanded: false }],
    ['collapse', { canExpand: true, distance: 80, isExpanded: true }],
    ['expand', { canExpand: true, distance: -80, isExpanded: false }],
    ['stay', { canExpand: false, distance: -80, isExpanded: false }],
    ['stay', { canExpand: true, distance: -80, isExpanded: true }],
  ] as const)('resolves to %s for %o', (expected, drag) => {
    expect(resolveSheetDrag(drag)).toBe(expected);
  });
});
