import { screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';
import { moderationRepository } from '@features/moderation/data/moderationRepository';

import ReportReviewPage from './page';

afterEach(() => vi.restoreAllMocks());

it('serves the report review', async () => {
  vi.spyOn(moderationRepository, 'isAdmin').mockResolvedValue(false);
  renderFeature(<ReportReviewPage />);

  expect(await screen.findByRole('heading', { name: 'Review reports' })).toBeVisible();
});
