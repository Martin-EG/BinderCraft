import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import SharePage from './page';

it('explains an incomplete link', async () => {
  renderFeature(<SharePage />);

  expect(
    await screen.findByRole('heading', { name: 'This link does not work' }),
  ).toBeVisible();
});
