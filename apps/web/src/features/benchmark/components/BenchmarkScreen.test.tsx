import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { useBenchmarkSetup } from '../hooks/useBenchmarkSetup';
import type { BenchmarkSetup } from '../types/benchmark';
import { BenchmarkScreen } from './BenchmarkScreen';

vi.mock('../hooks/useBenchmarkSetup', () => ({ useBenchmarkSetup: vi.fn() }));
vi.mock('../hooks/useIdleRate', () => ({ useIdleRate: () => 30 }));
vi.mock('./BenchmarkRun', () => ({ BenchmarkRun: () => <p>Running</p> }));

const prepare = vi.fn();
const show = (setup: BenchmarkSetup) => {
  vi.mocked(useBenchmarkSetup).mockReturnValue({ prepare, setup });
  return renderFeature(<BenchmarkScreen cycles={3} leafCount={20} />);
};

afterEach(() => vi.clearAllMocks());

it('explains the measurement and starts it', async () => {
  const { container } = show({ status: 'idle' });

  expect(screen.getByText(/20 leaves/)).toBeVisible();
  expect(screen.getByText(/gives 30 FPS/)).toBeVisible();
  expect(await getAxeViolations(container)).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Start measurement' }));
  expect(prepare).toHaveBeenCalled();
});

it('counts the pictures while they are made', () => {
  show({ status: 'preparing', done: 5, total: 360 });

  expect(screen.getByRole('status')).toHaveTextContent('5 of 360');
});

it('offers another try after a failure', () => {
  show({ status: 'failed' });

  expect(screen.getByRole('alert')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Start measurement' })).toBeVisible();
});

it('runs once the binder is ready', () => {
  show({
    status: 'ready',
    fixture: { binder: {} as never, cards: [], pictures: {} },
  });

  expect(screen.getByText('Running')).toBeVisible();
});
