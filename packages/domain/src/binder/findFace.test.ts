import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { findFace } from './findFace';

const binder = buildBinder();

describe('findFace', () => {
  it('finds a face with the place of its leaf', () => {
    expect(findFace(binder, 'leaf-1-back')).toEqual({
      face: binder.leaves[1]?.back,
      leafIndex: 1,
    });
  });

  it('returns null for an unknown face', () => {
    expect(findFace(binder, 'unknown')).toBeNull();
  });
});
