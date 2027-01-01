import type { Locale } from '@i18n/types/locale';

export const formatModerationDate = (locale: Locale, date: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(date),
  );
