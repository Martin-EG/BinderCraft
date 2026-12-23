import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import RootLayout, { generateMetadata } from './layout';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useServerInsertedHTML: vi.fn(),
}));

const saved = vi.hoisted(() => ({ locale: undefined as string | undefined }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (saved.locale ? { value: saved.locale } : undefined),
  }),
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

  it('uses the saved language', async () => {
    saved.locale = 'es';
    const markup = renderToStaticMarkup(await RootLayout({ children: null }));

    expect(markup).toContain('<html lang="es"');
    expect(markup).toContain('Tema oscuro');
    expect((await generateMetadata()).description).toContain('carpeta');
  });

  it('is not indexed by search engines', async () => {
    expect((await generateMetadata()).robots).toEqual({ index: false });
  });
});
