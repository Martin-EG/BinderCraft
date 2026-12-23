import { describe, expect, it } from 'vitest';

import { bendLeafPoint } from './bendLeafPoint';

const WIDTH = 234;
const MAX_BEND = 0.5;
const steps = Array.from({ length: 21 }, (_, index) => index / 20);

describe('bendLeafPoint', () => {
  it('rests flat on either side and reverses its faces', () => {
    const right = bendLeafPoint({ distance: 100, offset: 1 }, WIDTH, 0, MAX_BEND);
    const left = bendLeafPoint({ distance: 100, offset: 1 }, WIDTH, 1, MAX_BEND);

    expect(right.x).toBeCloseTo(100, 8);
    expect(right.z).toBeCloseTo(1, 8);
    expect(left.x).toBeCloseTo(-100, 8);
    expect(left.z).toBeCloseTo(-1, 8);
  });

  it('stays attached to the binding', () => {
    for (const progress of steps) {
      const { x, z } = bendLeafPoint(
        { distance: 0, offset: 0 },
        WIDTH,
        progress,
        MAX_BEND,
      );
      expect(Math.hypot(x, z)).toBeCloseTo(0, 8);
    }
  });

  it('bends without stretching', () => {
    for (const progress of steps) {
      const points = Array.from({ length: 235 }, (_, distance) =>
        bendLeafPoint({ distance, offset: 0 }, WIDTH, progress, MAX_BEND),
      );
      const length = points.slice(1).reduce((total, point, index) => {
        const previous = points[index] ?? point;
        return total + Math.hypot(point.x - previous.x, point.z - previous.z);
      }, 0);
      expect(length).toBeCloseTo(WIDTH, 2);
    }
  });

  it('stays straight when it cannot bend', () => {
    for (const progress of steps) {
      const middle = bendLeafPoint({ distance: 100, offset: 0 }, WIDTH, progress, 0);
      const edge = bendLeafPoint({ distance: 200, offset: 0 }, WIDTH, progress, 0);
      expect(edge.x).toBeCloseTo(middle.x * 2, 8);
      expect(edge.z).toBeCloseTo(middle.z * 2, 8);
    }
  });

  it('keeps cards at a constant height above the sheet', () => {
    for (const progress of steps) {
      const sheet = bendLeafPoint({ distance: 80, offset: 0 }, WIDTH, progress, MAX_BEND);
      const card = bendLeafPoint(
        { distance: 80, offset: 0.8 },
        WIDTH,
        progress,
        MAX_BEND,
      );
      expect(Math.hypot(card.x - sheet.x, card.z - sheet.z)).toBeCloseTo(0.8, 8);
    }
  });

  it('never passes through the open binder', () => {
    for (const progress of steps) {
      for (const distance of [0, 60, 120, 180, WIDTH]) {
        const { z } = bendLeafPoint({ distance, offset: 0 }, WIDTH, progress, MAX_BEND);
        expect(z).toBeGreaterThanOrEqual(-1e-6);
      }
    }
  });
});
