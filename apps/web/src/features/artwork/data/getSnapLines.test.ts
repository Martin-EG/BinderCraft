import { expect, it } from 'vitest';

import { createTestPlan } from '../testing/createTestPlan';
import { getSnapLines } from './getSnapLines';

it('offers centers and edges of the artboard and every insert', () => {
  const plan = createTestPlan();
  const { height, width } = plan.masterMm;
  const { x, y } = getSnapLines(plan);

  expect(x.slice(0, 3)).toEqual([width / 2, 0, width]);
  expect(x).toHaveLength(9);
  expect(x).toContain(plan.windows[1]?.originMm.x);
  expect(new Set(y)).toEqual(new Set([height / 2, 0, height]));
});
