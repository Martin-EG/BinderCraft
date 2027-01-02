import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing';
import { replaceFace } from './replaceFace';

describe('replaceFace', () => {
  it('replaces just the target side and ignores stale target identities', () => {
    const binder = buildBinder([{ back: [[1, 0, 'a']] }, {}]);
    const [first, second] = binder.leaves;
    if (!first || !second) throw new Error('Expected two leaves');
    const face = { ...first.back, id: 'copy' };
    const command = { type: 'replaceFace', face, faceId: first.back.id } as const;
    const result = replaceFace(binder, command);

    expect(result.leaves).toEqual([{ ...first, back: face }, second]);
    expect(result.leaves[0]?.front).toBe(first.front);
    expect(replaceFace(result, command)).toBe(result);
  });
});
