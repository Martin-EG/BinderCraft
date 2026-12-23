'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';

import { LocaleContext } from './localeContext';
import { createLocaleCookie } from './localeCookie';
import type { Locale } from './types/locale';

interface LocaleProviderProps {
  readonly children: ReactNode;
  readonly initialLocale: Locale;
}

export const LocaleProvider = ({ children, initialLocale }: LocaleProviderProps) => {
  const [locale, setLocaleState] = useState(initialLocale);

  const setLocale = (nextLocale: Locale) => {
    document.cookie = createLocaleCookie(nextLocale);
    document.documentElement.lang = nextLocale;
    setLocaleState(nextLocale);
  };

  return <LocaleContext value={{ locale, setLocale }}>{children}</LocaleContext>;
};
