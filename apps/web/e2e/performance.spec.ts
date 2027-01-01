import { expect, test } from '@playwright/test';

test('measures a short binder in every view', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/performance?leaves=2&cycles=2');
  await page.getByRole('button', { name: 'Start measurement' }).click();

  await expect(page.getByRole('heading', { name: 'Results' })).toBeVisible({
    timeout: 150_000,
  });
  const report = JSON.parse(
    await page.getByRole('textbox', { name: 'Full report' }).inputValue(),
  );
  expect(report).toMatchObject({ cards: 36, leaves: 2, isInterrupted: false });
  expect(report.flat.turns).toBeGreaterThan(0);
  expect(report.spatial.memory).toHaveLength(2);
  expect(report.spatial.memory[1].textures).toBeGreaterThan(0);
  await expect(page.getByText('3D memory stayed stable.')).toBeVisible();
});
