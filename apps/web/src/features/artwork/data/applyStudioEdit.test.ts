import { describe, expect, it } from 'vitest';

import { createStudio } from '../testing/createStudio';
import { applyStudioEdit } from './applyStudioEdit';

describe('applyStudioEdit', () => {
  it('changes layers without touching the layout', () => {
    const state = createStudio();
    const edited = applyStudioEdit(state, { type: 'remove' });

    expect(edited).toEqual({ ...state, layers: [], selectedId: null });
  });

  it('changes pockets and gaps', () => {
    const state = createStudio();
    const position = { column: 0, row: 0 };

    expect(applyStudioEdit(state, { type: 'togglePocket', position }).region).toEqual([
      { column: 1, row: 0 },
    ]);
    expect(
      applyStudioEdit(state, { type: 'gapMode', gapMode: 'continuous' }).gapMode,
    ).toBe('continuous');
  });

  it('keeps the same state when nothing changes', () => {
    const state = createStudio();

    expect(applyStudioEdit(state, { type: 'gapMode', gapMode: 'compensated' })).toBe(
      state,
    );
    expect(applyStudioEdit(state, { type: 'move', step: 1 })).toBe(state);
  });
});
