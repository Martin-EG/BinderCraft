import type { Metadata } from 'next';

import { WaitlistForm } from '@features/landing/components/WaitlistForm';
import { LegalScreen } from '@features/legal/components/LegalScreen';
import { getLegalContact } from '@features/legal/data/getLegalContact';
import { messagesByLocale } from '@i18n/messages';
import { readLocale } from '@i18n/readLocale';

export const generateMetadata = async (): Promise<Metadata> => {
  const { legal, shell } = messagesByLocale[await readLocale()];
  return { title: `${legal.documents.privacy.title} · ${shell.brand}` };
};

export default function PrivacyPage() {
  return (
    <LegalScreen contact={getLegalContact()} kind="privacy">
      <WaitlistForm action="leave" />
    </LegalScreen>
  );
}
