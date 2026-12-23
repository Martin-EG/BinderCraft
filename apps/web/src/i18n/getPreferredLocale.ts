import type { Locale } from './types/locale';

interface LocaleSignals {
  readonly acceptLanguage?: string | null;
  readonly saved?: string | undefined;
}

const isLocale = (value: string | undefined): value is Locale =>
  value === 'en' || value === 'es';

// Browsers list their languages from most to least preferred.
export const getPreferredLocale = ({ acceptLanguage, saved }: LocaleSignals): Locale => {
  if (isLocale(saved)) return saved;
  const languages = (acceptLanguage ?? '')
    .split(',')
    .map((entry) => entry.trim().slice(0, 2).toLowerCase());
  return languages.find(isLocale) ?? 'en';
};
