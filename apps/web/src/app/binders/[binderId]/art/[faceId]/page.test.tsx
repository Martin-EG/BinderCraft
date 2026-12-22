import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import ArtworkPage from './page';

describe('ArtworkPage', () => {
  it('opens the face from the route', async () => {
    const params = Promise.resolve({ binderId: 'missing', faceId: 'face' });
    renderFeature(await ArtworkPage({ params }));

    expect(
      await screen.findByRole('heading', { name: 'Binder not found' }),
    ).toBeVisible();
  });
});
