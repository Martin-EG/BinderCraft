import { screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { useBenchmarkRun } from '../hooks/useBenchmarkRun';
import { createReport } from '../testing/createReport';
import { BenchmarkRun } from './BenchmarkRun';

vi.mock('../hooks/useBenchmarkRun', () => ({ useBenchmarkRun: vi.fn() }));
vi.mock('@features/binder/components/workspace/SpreadPages', () => ({
  SpreadPages: () => <p>Pages</p>,
}));

const fixture = { binder: {} as never, cards: [], pictures: {} };
const idle = { isOpen: false, pixelRatio: 2, report: null, step: null };

afterEach(() => vi.clearAllMocks());

it('waits for the binder before it shows pages', () => {
  vi.mocked(useBenchmarkRun).mockReturnValue(idle);

  renderFeature(<BenchmarkRun cycles={1} fixture={fixture} />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading');
  expect(screen.queryByText('Pages')).not.toBeInTheDocument();
});

it('names the step while the pages turn', () => {
  vi.mocked(useBenchmarkRun).mockReturnValue({
    ...idle,
    isOpen: true,
    step: { cycle: 2, phase: 'spatial' },
  });

  renderFeature(<BenchmarkRun cycles={3} fixture={fixture} />);

  expect(screen.getByRole('status')).toHaveTextContent('3D view, pass 2');
  expect(screen.getByText('Pages')).toBeVisible();
});

it('shows the results when the run ends', () => {
  vi.mocked(useBenchmarkRun).mockReturnValue({ ...idle, report: createReport() });

  renderFeature(<BenchmarkRun cycles={1} fixture={fixture} />);

  expect(screen.getByRole('heading', { name: 'Results' })).toBeVisible();
});
