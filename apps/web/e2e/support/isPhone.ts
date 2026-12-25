import type { Page } from '@playwright/test';

const TABLET_WIDTH = 768;

export const isPhone = (page: Page): boolean =>
  (page.viewportSize()?.width ?? TABLET_WIDTH) < TABLET_WIDTH;
