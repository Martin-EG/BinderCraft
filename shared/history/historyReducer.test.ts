import { describe, expect, it } from 'vitest';

import { historyReducer } from './historyReducer';
import type { History } from './types/history';

const initial: History<string> = { past: [], present: 'A', future: [] };
const commit = (history: History<string>, value: string, group?: string) =>
  historyReducer(history, { type: 'commit', group, value });

describe('historyReducer', () => {
  it('undoes and redoes committed versions', () => {
    const undone = historyReducer(commit(initial, 'B'), { type: 'undo' });

    expect(undone.present).toBe('A');
    expect(historyReducer(undone, { type: 'redo' }).present).toBe('B');
  });

  it('drops the redo branch after a new edit', () => {
    const undone = historyReducer(commit(initial, 'B'), { type: 'undo' });

    expect(commit(undone, 'C')).toMatchObject({ future: [], present: 'C' });
  });

  it('ignores actions without a change', () => {
    expect(historyReducer(initial, { type: 'undo' })).toBe(initial);
    expect(historyReducer(initial, { type: 'redo' })).toBe(initial);
    expect(commit(initial, 'A')).toBe(initial);
  });

  it('undoes the steps of one gesture together', () => {
    const dragged = commit(commit(initial, 'B', 'drag'), 'C', 'drag');
    expect(dragged).toMatchObject({ past: ['A'], present: 'C' });

    expect(commit(dragged, 'D', 'other').past).toEqual(['A', 'C']);
    expect(commit(commit(dragged, 'D'), 'E', 'drag').past).toEqual(['A', 'C', 'D']);
    const undone = historyReducer(dragged, { type: 'undo' });
    expect(commit(undone, 'D', 'drag').past).toEqual(['A']);
  });

  it('bounds retained versions', () => {
    const history = Array.from({ length: 120 }, (_, index) => String(index)).reduce(
      (current, value) => commit(current, value),
      initial,
    );

    expect(history.past).toHaveLength(100);
  });
});
