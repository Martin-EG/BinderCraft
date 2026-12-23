import { expect } from '@playwright/test';

import { test } from '../support/test';
import { coverFace } from './coverFace';
import { createBinder } from './createBinder';

const layouts = [
  { columns: 2, name: 'Compact 4', rows: 2 },
  { columns: 3, name: 'Compact 6', rows: 2 },
  { columns: 3, name: 'Standard 9', rows: 3 },
];

test.skip(({ isMobile }) => isMobile, 'The layout is the same on every screen');

for (const { columns, name, rows } of layouts) {
  test(`continues art across ${columns} × ${rows} pockets`, async ({ page }) => {
    await createBinder(page, name);
    await coverFace(page, { columns, rows });
    const artwork = page.getByRole('button', { name: /, artwork$/ });
    await expect(artwork).toHaveCount(columns * rows + 1);

    await expect(page.getByRole('group', { name: 'Leaf 1 · front' })).toHaveScreenshot(
      `layout-${columns}x${rows}.png`,
    );
  });
}
