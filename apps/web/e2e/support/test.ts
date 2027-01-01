import type { Page } from '@playwright/test';
import { test as base, expect } from '@playwright/test';

import { supabaseUrl } from './config';
import { mockCatalog } from './mockCatalog';

export const password = 'test-password';

interface AccountOptions {
  readonly data?: object;
  readonly isAdmin?: boolean;
  readonly isInviter?: boolean;
  readonly storageBytes?: number;
}

export const createAccount = async (options: AccountOptions = {}): Promise<string> => {
  const email = `${crypto.randomUUID()}@example.com`;
  await fetch(`${supabaseUrl}/test/accounts`, {
    method: 'POST',
    body: JSON.stringify({ ...options, email, password }),
  });
  return email;
};

export const signIn = async (page: Page, email: string): Promise<void> => {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL((url) => url.pathname !== '/login');
};

export const test = base.extend({
  page: async ({ page }, provide) => {
    const blocked: string[] = [];
    page.on('console', (message) => {
      if (message.text().includes('Content Security Policy'))
        blocked.push(message.text());
    });
    await mockCatalog(page);
    await page.goto('/login');
    await signIn(page, await createAccount());
    await provide(page);
    expect(blocked).toEqual([]);
  },
});
