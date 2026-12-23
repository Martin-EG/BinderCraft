import { act, renderHook } from '@testing-library/react';
import { use } from 'react';
import { afterEach, expect, it } from 'vitest';

import { LocaleContext } from './localeContext';
import { createLocaleCookie } from './localeCookie';
import { LocaleProvider } from './LocaleProvider';

afterEach(() => {
  document.cookie = `${createLocaleCookie('')}; Max-Age=0`;
  document.documentElement.lang = '';
});

it('changes the page language and remembers it', () => {
  const { result } = renderHook(() => use(LocaleContext), {
    wrapper: ({ children }) => (
      <LocaleProvider initialLocale="en">{children}</LocaleProvider>
    ),
  });
  expect(result.current.locale).toBe('en');

  act(() => result.current.setLocale('es'));

  expect(result.current.locale).toBe('es');
  expect(document.documentElement.lang).toBe('es');
  expect(document.cookie).toContain('locale=es');
});
