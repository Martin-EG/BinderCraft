import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { LandingScreen } from './LandingScreen';

it('is an accessible page with one form', async () => {
  const { container } = renderFeature(<LandingScreen />);

  expect(screen.getByRole('main')).toBeVisible();
  expect(screen.getByRole('contentinfo')).toBeVisible();
  expect(screen.getAllByRole('form')).toHaveLength(1);
  expect(await getAxeViolations(container)).toEqual([]);
});
