import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import CreateBinderPage from './page';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe('CreateBinderPage', () => {
  it('renders the creation form', () => {
    renderFeature(<CreateBinderPage />);

    expect(screen.getByRole('heading', { name: 'Create a binder' })).toBeVisible();
  });
});
