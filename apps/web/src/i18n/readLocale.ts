import { cookies, headers } from 'next/headers';

import { getPreferredLocale } from './getPreferredLocale';
import { LOCALE_COOKIE } from './localeCookie';
import type { Locale } from './types/locale';

export const readLocale = async (): Promise<Locale> =>
  getPreferredLocale({
    acceptLanguage: (await headers()).get('accept-language'),
    saved: (await cookies()).get(LOCALE_COOKIE)?.value,
  });
