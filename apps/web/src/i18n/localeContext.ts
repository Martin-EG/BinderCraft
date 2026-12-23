import { createContext } from 'react';

import type { Locale } from './types/locale';

interface LocaleState {
  readonly locale: Locale;
  readonly setLocale: (locale: Locale) => void;
}

export const LocaleContext = createContext<LocaleState>({
  locale: 'en',
  setLocale: () => undefined,
});
