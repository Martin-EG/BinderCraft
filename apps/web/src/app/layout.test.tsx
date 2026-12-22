import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import RootLayout, { metadata } from './layout';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useServerInsertedHTML: vi.fn(),
}));

describe('RootLayout', () => {
  it('renders the language, shell and page', () => {
    const markup = renderToStaticMarkup(<RootLayout>Page content</RootLayout>);

    expect(markup).toContain('<html lang="en"');
    expect(markup).toContain('BinderCraft');
    expect(markup).toContain('Page content');
  });

  it('is not indexed by search engines', () => {
    expect(metadata.robots).toEqual({ index: false });
  });
});
