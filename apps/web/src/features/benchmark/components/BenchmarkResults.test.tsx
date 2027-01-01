import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { createReport } from '../testing/createReport';
import { BenchmarkResults } from './BenchmarkResults';

it('shows the verdicts and copies the whole report', async () => {
  const user = userEvent.setup();
  const report = createReport();
  const { container } = renderFeature(<BenchmarkResults report={report} />);

  expect(screen.getAllByRole('listitem')).toHaveLength(5);
  await user.click(screen.getByRole('button', { name: 'Copy the report' }));

  expect(await screen.findByRole('button', { name: 'Copied' })).toBeVisible();
  await expect(navigator.clipboard.readText()).resolves.toBe(JSON.stringify(report));
  expect(await getAxeViolations(container)).toEqual([]);
});

it('keeps the report on screen when copying is refused', async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'));
  renderFeature(<BenchmarkResults report={createReport()} />);

  await user.click(screen.getByRole('button', { name: 'Copy the report' }));

  expect(screen.getByRole('button', { name: 'Copy the report' })).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Full report' })).toBeVisible();
});
