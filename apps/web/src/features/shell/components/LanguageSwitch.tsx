import { use } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { LocaleContext } from '@i18n/localeContext';

// The offered language describes itself, so people who need it can read it.
const offers = {
  en: { label: 'ES: ver en español', locale: 'es', text: 'ES' },
  es: { label: 'EN: view in English', locale: 'en', text: 'EN' },
} as const;

export const LanguageSwitch = () => {
  const { locale, setLocale } = use(LocaleContext);
  const offer = offers[locale];

  return (
    <Button
      aria-label={offer.label}
      lang={offer.locale}
      onClick={() => setLocale(offer.locale)}
      size="compact"
      variant="quiet"
    >
      {offer.text}
    </Button>
  );
};
