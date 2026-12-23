import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import RootLayout, { metadata } from './layout';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useServerInsertedHTML: vi.fn(),
}));

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-nonce': 'abc' }),
}));

describe('RootLayout', () => {
  it('renders the language, shell and page', async () => {
    const markup = renderToStaticMarkup(await RootLayout({ children: 'Page content' }));

    expect(markup).toContain('<html lang="en"');
    expect(markup).toContain('nonce="abc"');
    expect(markup).toContain('BinderCraft');
    expect(markup).toContain('Page content');
  });

  it('is not indexed by search engines', () => {
    expect(metadata.robots).toEqual({ index: false });
  });
});
