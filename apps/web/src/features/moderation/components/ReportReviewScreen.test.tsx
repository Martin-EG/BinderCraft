import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { moderationRepository } from '../data/moderationRepository';
import { testQueue } from '../testing/testQueue';
import { ReportReviewScreen } from './ReportReviewScreen';

afterEach(() => vi.restoreAllMocks());

describe('ReportReviewScreen', () => {
  it('shows the queue to administrators', async () => {
    vi.spyOn(moderationRepository, 'isAdmin').mockResolvedValue(true);
    vi.spyOn(moderationRepository, 'readQueue').mockResolvedValue(testQueue);
    renderFeature(<ReportReviewScreen />);

    expect(await screen.findByRole('heading', { name: 'Open reports' })).toBeVisible();
  });

  it('never reads reports for other accounts', async () => {
    vi.spyOn(moderationRepository, 'isAdmin').mockResolvedValue(false);
    const read = vi.spyOn(moderationRepository, 'readQueue');
    renderFeature(<ReportReviewScreen />);

    expect(await screen.findByText('Your account cannot review reports.')).toBeVisible();
    expect(read).not.toHaveBeenCalled();
  });

  it('reports a failure', async () => {
    vi.spyOn(moderationRepository, 'isAdmin').mockRejectedValue(new Error('Offline'));
    renderFeature(<ReportReviewScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
