import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { accountRepository } from '../data/accountRepository';
import { testUsage } from '../testing/testUsage';
import { UsageSummary } from './UsageSummary';

afterEach(() => vi.restoreAllMocks());

describe('UsageSummary', () => {
  it('shows what the account uses', async () => {
    vi.spyOn(accountRepository, 'getUsage').mockResolvedValue(testUsage);
    const { container } = renderFeature(<UsageSummary />);

    expect(await screen.findByText('35 of 250 MB')).toBeVisible();
    expect(screen.getByText('3 of 50')).toBeVisible();
    expect(screen.getByText('1200 of 5000')).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('reports a failure', async () => {
    vi.spyOn(accountRepository, 'getUsage').mockRejectedValue(new Error('Offline'));
    renderFeature(<UsageSummary />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
