import type { Metadata } from 'next';

import { LandingScreen } from '@features/landing/components/LandingScreen';
import { messagesByLocale } from '@i18n/messages';
import { readLocale } from '@i18n/readLocale';

export const generateMetadata = async (): Promise<Metadata> => {
  const { landing } = messagesByLocale[await readLocale()];
  const summary = { description: landing.metaDescription, title: landing.metaTitle };
  return { ...summary, openGraph: { ...summary, type: 'website' } };
};

export default function LandingPage() {
  return <LandingScreen />;
}
