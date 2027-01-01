import { screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import PerformancePage from './page';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('Not found');
  },
}));

const searchParams = Promise.resolve({ leaves: '2' });

afterEach(() => vi.unstubAllEnvs());

it('offers the measurement where it is enabled', async () => {
  vi.stubEnv('BENCHMARK_ENABLED', '1');

  renderFeature(await PerformancePage({ searchParams }));

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Performance');
  expect(screen.getByText(/2 leaves/)).toBeVisible();
});

it('does not exist elsewhere', async () => {
  vi.stubEnv('VERCEL_ENV', 'production');

  await expect(PerformancePage({ searchParams })).rejects.toThrow('Not found');
});
