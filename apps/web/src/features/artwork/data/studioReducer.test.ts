import { describe, expect, it } from 'vitest';

import type { History } from '@bindercraft/shared/history';

import { createStudio } from '../testing/createStudio';
import { createTextLayer } from '../testing/createTextLayer';
import type { StudioEdit, StudioState } from '../types/studio';
import { studioReducer } from './studioReducer';

const initial: History<StudioState> = { future: [], past: [], present: createStudio() };
const edit = (history: History<StudioState>, change: StudioEdit, group?: string) =>
  studioReducer(history, { type: 'edit', edit: change, group });

describe('studioReducer', () => {
  it('undoes layer, pocket and gap changes in order', () => {
    const position = { column: 0, row: 1 };
    const inserted = edit(initial, { type: 'insert', layer: createTextLayer() });
    const toggled = edit(inserted, { type: 'togglePocket', position });
    const changed = edit(toggled, { type: 'gapMode', gapMode: 'continuous' });
    const steps = [toggled, inserted, initial].map(({ present }) => present);

    let history = changed;
    for (const step of steps) {
      history = studioReducer(history, { type: 'undo' });
      expect(history.present).toBe(step);
    }
    expect(studioReducer(history, { type: 'redo' }).present).toBe(inserted.present);
  });

  it('selects a layer without a step and keeps redo', () => {
    const inserted = edit(initial, { type: 'insert', layer: createTextLayer() });
    const undone = studioReducer(inserted, { type: 'undo' });
    const selected = edit(undone, { type: 'select', id: 'other' });

    expect(selected).toMatchObject({ past: [], present: { selectedId: 'other' } });
    expect(selected.future).toHaveLength(1);
  });

  it('groups the steps of a gesture', () => {
    const move = (x: number): StudioEdit => ({
      type: 'change',
      changes: { x },
      id: 'layer',
    });
    const moved = edit(edit(initial, move(60), 'drag'), move(70), 'drag');

    expect(moved.present.layers).toMatchObject([{ x: 70 }]);
    expect(moved.past).toEqual([initial.present]);
  });
});
