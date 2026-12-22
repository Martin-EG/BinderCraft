import { expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderWithDesign } from '@bindercraft/shared/testing';

import { toPagePoint } from '../data/toPagePoint';
import { createTestPlan } from '../testing/createTestPlan';
import type { ActiveGuides } from '../types/guides';
import { GuideLines } from './GuideLines';

const { geometry } = testTemplate;
const plan = createTestPlan();

const setup = (guides: ActiveGuides) =>
  renderWithDesign(
    <GuideLines geometry={geometry} guides={guides} plan={plan} />,
  ).container.querySelectorAll('line');

it('draws only active guides at their place on the page', () => {
  expect(setup({ x: null, y: null })).toHaveLength(0);
  expect(setup({ x: null, y: 20 })).toHaveLength(1);

  const [vertical] = setup({ x: 30, y: null });
  const { x } = toPagePoint({ x: 30, y: 0 }, geometry, plan);
  expect(vertical).toHaveAttribute('x1', String(x));
  expect(vertical).toHaveAttribute('x2', String(x));
});
