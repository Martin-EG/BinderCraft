import { describe, expect, it } from 'vitest';

import { bendLeafPoint } from './bendLeafPoint';
import { getLeafBinding } from './getLeafBinding';

const LEAF_COUNT = 20;
const LEAF_PITCH_MM = 2.4;
const WIDTH = 234;

const getBinding = (leafIndex: number, progress: number, closure = 0) =>
  getLeafBinding({
    closure,
    leafCount: LEAF_COUNT,
    leafIndex,
    leafPitch: LEAF_PITCH_MM,
    progress,
  });

describe('getLeafBinding', () => {
  it('stacks unturned leaves with the first on top', () => {
    expect(getBinding(0, 0).z).toBeCloseTo(19.5 * LEAF_PITCH_MM, 8);
    expect(getBinding(19, 0).z).toBeCloseTo(0.5 * LEAF_PITCH_MM, 8);
  });

  it('stacks turned leaves with the last on top', () => {
    expect(getBinding(0, 1).z).toBeCloseTo(0.5 * LEAF_PITCH_MM, 8);
    expect(getBinding(19, 1).z).toBeCloseTo(19.5 * LEAF_PITCH_MM, 8);
  });

  it('moves leaves inside the cover while closing', () => {
    expect(getBinding(0, 0).x).toBeCloseTo(16.5, 8);
    expect(getBinding(0, 0, 1).x).toBeCloseTo(30, 8);
    expect(getBinding(0, 1, 1).x).toBeCloseTo(-30, 8);
  });

  it.each([
    { leafCount: 20, leafIndex: 0, leafPitch: 2.4, maxBend: 0.5 },
    { leafCount: 20, leafIndex: 10, leafPitch: 2.4, maxBend: 0.5 },
    { leafCount: 20, leafIndex: 19, leafPitch: 2.4, maxBend: 0.5 },
    { leafCount: 12, leafIndex: 0, leafPitch: 5, maxBend: 0 },
    { leafCount: 12, leafIndex: 6, leafPitch: 5, maxBend: 0 },
    { leafCount: 12, leafIndex: 11, leafPitch: 5, maxBend: 0 },
  ])('turns clear of both stacks: %o', ({ maxBend, ...leaf }) => {
    const rightTop = (leaf.leafCount - leaf.leafIndex - 1) * leaf.leafPitch;
    const leftTop = leaf.leafIndex * leaf.leafPitch;

    for (let progress = 0; progress <= 1; progress += 0.02) {
      const binding = getLeafBinding({ ...leaf, closure: 0, progress });
      for (let distance = 0; distance <= WIDTH; distance += 13) {
        const point = bendLeafPoint({ distance, offset: 0 }, WIDTH, progress, maxBend);
        const stackTop = binding.x + point.x > 0 ? rightTop : leftTop;
        expect(binding.z + point.z).toBeGreaterThan(stackTop);
      }
    }
  });
});
