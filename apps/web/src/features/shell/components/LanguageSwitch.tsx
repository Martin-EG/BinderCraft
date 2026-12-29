import { use } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { useSaveLocale } from '@features/auth/hooks/useSaveLocale';
import { LocaleContext } from '@i18n/localeContext';

// The offered language describes itself, so people who need it can read it.
const offers = {
  en: { label: 'ES: ver en español', locale: 'es', text: 'ES' },
  es: { label: 'EN: view in English', locale: 'en', text: 'EN' },
} as const;

export const LanguageSwitch = () => {
  const { locale, setLocale } = use(LocaleContext);
  const saveLocale = useSaveLocale();
  const offer = offers[locale];

  const switchLanguage = () => {
    setLocale(offer.locale);
    saveLocale(offer.locale);
  };

  return (
    <Button
      aria-label={offer.label}
      lang={offer.locale}
      onClick={switchLanguage}
      size="compact"
      variant="quiet"
    >
      {offer.text}
    </Button>
  );
};
