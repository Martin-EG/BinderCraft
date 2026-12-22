import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import BinderPage from './page';

describe('BinderPage', () => {
  it('opens the binder from the route', async () => {
    renderFeature(await BinderPage({ params: Promise.resolve({ binderId: 'missing' }) }));

    expect(
      await screen.findByRole('heading', { name: 'Binder not found' }),
    ).toBeVisible();
  });
});
