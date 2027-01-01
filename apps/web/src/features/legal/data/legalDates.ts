import type { LegalDocumentKind } from '@i18n/types/legal';
import type { Locale } from '@i18n/types/locale';

// Change a date together with the text of its document, in both languages.
const updatedOn: Readonly<Record<LegalDocumentKind, string | null>> = {
  privacy: '2027-01-01',
  support: null,
  terms: '2026-12-30',
};

export const getUpdatedDate = (
  kind: LegalDocumentKind,
  locale: Locale,
): string | null => {
  const date = updatedOn[kind];
  if (!date) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(date),
  );
};
