import type { Metadata } from 'next';

import { PrivacyScreen } from '@features/landing/components/PrivacyScreen';
import { messagesByLocale } from '@i18n/messages';
import { readLocale } from '@i18n/readLocale';

export const generateMetadata = async (): Promise<Metadata> => {
  const { landing, shell } = messagesByLocale[await readLocale()];
  return { title: `${landing.privacyTitle} · ${shell.brand}` };
};

export default function PrivacyPage() {
  return <PrivacyScreen />;
}
