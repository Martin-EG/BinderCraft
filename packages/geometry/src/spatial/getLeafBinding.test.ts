import { describe, expect, it } from 'vitest';

import { bendLeafPoint } from './bendLeafPoint';
import { getLeafBinding } from './getLeafBinding';
import { LEAF_PITCH_MM } from './leafPitch';

const LEAF_COUNT = 20;
const WIDTH = 234;

const getBinding = (leafIndex: number, progress: number, closure = 0) =>
  getLeafBinding({ closure, leafCount: LEAF_COUNT, leafIndex, progress });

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

  it.each([0, 10, 19])('turns leaf %i clear of both stacks', (leafIndex) => {
    const rightTop = (LEAF_COUNT - leafIndex - 1) * LEAF_PITCH_MM;
    const leftTop = leafIndex * LEAF_PITCH_MM;

    for (let progress = 0; progress <= 1; progress += 0.02) {
      const binding = getBinding(leafIndex, progress);
      for (let distance = 0; distance <= WIDTH; distance += 13) {
        const point = bendLeafPoint({ distance, offset: 0 }, WIDTH, progress);
        const stackTop = binding.x + point.x > 0 ? rightTop : leftTop;
        expect(binding.z + point.z).toBeGreaterThan(stackTop);
      }
    }
  });
});
