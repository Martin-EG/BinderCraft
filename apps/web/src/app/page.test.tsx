import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import LibraryPage from './page';

describe('LibraryPage', () => {
  it('renders the binder library', () => {
    renderFeature(<LibraryPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'My binders' })).toBeVisible();
  });
});
