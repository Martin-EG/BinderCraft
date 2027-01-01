import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { test } from '../support/test';
import { expectScreenshot } from './expectScreenshot';

const owner = { binderId: 'binder', ownerEmail: 'owner@example.com' };
const queue = {
  blocked: [{ ...owner, binderName: 'Copies', blockedAt: '2026-12-30T10:00:00Z' }],
  cases: [
    {
      ...owner,
      binderName: 'Favorites',
      link: '/share#token',
      reports: [
        {
          createdAt: '2026-12-31T10:00:00Z',
          details: 'This is my painting. Write to artist@example.com.',
          id: 1,
          reason: 'rights',
        },
      ],
    },
  ],
  decisions: [
    {
      action: 'block',
      actorEmail: 'admin@example.com',
      binderId: 'binder',
      binderName: 'Copies',
      createdAt: '2026-12-30T10:00:00Z',
      id: 1,
      isFromEditor: false,
      reportCount: 2,
    },
  ],
};

// Fixed answers, because reports of other tests and their dates would change the picture.
const answer = (page: Page, name: string, body: unknown) =>
  page.route(`**/rest/v1/rpc/${name}`, (route) =>
    route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: body }),
  );

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('shows the reports to an administrator', async ({ page }) => {
      await answer(page, 'is_admin', true);
      await answer(page, 'get_moderation_queue', queue);
      await page.goto('/admin/reports');
      await expect(page.getByRole('heading', { name: 'Open reports' })).toBeVisible();

      await expectScreenshot(page, `report-review-${colorScheme}`);
    });
  });
}
