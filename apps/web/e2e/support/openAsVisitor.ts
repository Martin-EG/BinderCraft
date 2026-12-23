import type { Browser, Page } from '@playwright/test';

import { mockCatalog } from './mockCatalog';

export const openAsVisitor = async (browser: Browser, url: string): Promise<Page> => {
  const context = await browser.newContext();
  const visitor = await context.newPage();
  await mockCatalog(visitor);
  await visitor.goto(url);
  return visitor;
};
