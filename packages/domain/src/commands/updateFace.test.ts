import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { updateFace } from './updateFace';

describe('updateFace', () => {
  it('changes only the addressed face', () => {
    const binder = buildBinder([
      { front: [[0, 0, 'a']], back: [[0, 0, 'b']] },
      { front: [[0, 0, 'c']] },
    ]);
    const updated = updateFace(binder, 'leaf-0-back', () => []);

    expect(updated.leaves[0]?.back.placements).toEqual([]);
    expect(updated.leaves[0]?.front).toBe(binder.leaves[0]?.front);
    expect(updated.leaves[1]).toBe(binder.leaves[1]);
  });

  it('rejects an unknown face', () => {
    expect(() => updateFace(buildBinder(), 'unknown', () => [])).toThrow(
      'FACE_NOT_FOUND',
    );
  });
});
