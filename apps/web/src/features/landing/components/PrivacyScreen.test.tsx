import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { PrivacyScreen } from './PrivacyScreen';

it('explains what is kept and offers to delete it', async () => {
  const { container } = renderFeature(<PrivacyScreen />);

  expect(screen.getByText(/^Your email, the language/)).toBeVisible();
  expect(screen.getByRole('form', { name: 'Remove my email' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Back to BinderCraft' })).toHaveAttribute(
    'href',
    '/beta',
  );
  expect(await getAxeViolations(container)).toEqual([]);
});
