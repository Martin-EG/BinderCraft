import { describe, expect, it } from 'vitest';

import { getDraggedRotation } from './getDraggedRotation';

const center = { x: 50, y: 50 };
const start = { x: 50, y: 0 };
const rotateTo = (degrees: number, initial = 0, canSnap = true) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  const current = { x: 50 + 50 * Math.cos(angle), y: 50 + 50 * Math.sin(angle) };
  return getDraggedRotation({ canSnap, center, current, initial, start });
};

describe('getDraggedRotation', () => {
  it('follows the pointer from the current rotation', () => {
    expect(rotateTo(20)).toBe(20);
    expect(rotateTo(20, 10)).toBe(30);
    expect(rotateTo(-60)).toBe(-60);
  });

  it('snaps to steps of 45 degrees', () => {
    expect(rotateTo(87)).toBe(90);
    expect(rotateTo(-2)).toBe(0);
    expect(rotateTo(87, 0, false)).toBe(87);
  });

  it('stays between -180 and 180 degrees', () => {
    expect(rotateTo(60, 170)).toBe(-130);
    expect(rotateTo(-60, -170)).toBe(130);
  });
});
