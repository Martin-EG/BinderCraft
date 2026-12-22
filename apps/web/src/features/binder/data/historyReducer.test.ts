import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import type { BinderHistory } from '../types/workspace';
import { historyReducer } from './historyReducer';

const createVersion = (name: string) => ({ ...buildBinder(), name });
const initial: BinderHistory = { past: [], present: createVersion('A'), future: [] };

describe('historyReducer', () => {
  it('undoes and redoes committed versions', () => {
    const committed = historyReducer(initial, {
      type: 'commit',
      binder: createVersion('B'),
    });
    const undone = historyReducer(committed, { type: 'undo' });

    expect(undone.present.name).toBe('A');
    expect(historyReducer(undone, { type: 'redo' }).present.name).toBe('B');
  });

  it('drops the redo branch after a new edit', () => {
    const committed = historyReducer(initial, {
      type: 'commit',
      binder: createVersion('B'),
    });
    const branched = historyReducer(historyReducer(committed, { type: 'undo' }), {
      type: 'commit',
      binder: createVersion('C'),
    });

    expect(branched.future).toEqual([]);
    expect(branched.present.name).toBe('C');
  });

  it('ignores actions without a change', () => {
    expect(historyReducer(initial, { type: 'undo' })).toBe(initial);
    expect(historyReducer(initial, { type: 'redo' })).toBe(initial);
    expect(historyReducer(initial, { type: 'commit', binder: initial.present })).toBe(
      initial,
    );
  });

  it('bounds retained versions', () => {
    const history = Array.from({ length: 120 }, (_, index) =>
      createVersion(String(index)),
    ).reduce<BinderHistory>(
      (current, binder) => historyReducer(current, { type: 'commit', binder }),
      initial,
    );

    expect(history.past).toHaveLength(100);
  });
});
