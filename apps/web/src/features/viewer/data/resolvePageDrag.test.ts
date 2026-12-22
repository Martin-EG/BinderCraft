import { describe, expect, it } from 'vitest';

import { resolvePageDrag } from './resolvePageDrag';

const drag = { spreadCount: 3, spreadIndex: 1, turnDistance: 200 };

describe('resolvePageDrag', () => {
  it.each([
    ['front', -100, 1.5, 2],
    ['front', -20, 1.1, 1],
    ['front', 100, 1, 1],
    ['front', -900, 2, 2],
    ['back', 100, 0.5, 0],
    ['back', 20, 0.9, 1],
    ['back', -100, 1, 1],
  ] as const)('drags the %s page by %i', (side, distance, position, target) => {
    const result = resolvePageDrag({ ...drag, distance, side });

    expect(result.position).toBeCloseTo(position, 8);
    expect(result.target).toBe(target);
  });
});
