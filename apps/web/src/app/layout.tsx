import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import type { ReactNode } from 'react';

import { colorModeScript } from '@bindercraft/shared/design/colorModeScript';
import { AppHeader } from '@features/shell/components/AppHeader';
import { AppProviders } from '@features/shell/components/AppProviders';
import { getPreferredLocale } from '@i18n/getPreferredLocale';
import { LOCALE_COOKIE } from '@i18n/localeCookie';
import { messagesByLocale } from '@i18n/messages';
import type { Locale } from '@i18n/types/locale';

import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/caveat';
import '@fontsource-variable/cinzel';
import '@fontsource-variable/figtree';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/orbitron';
import '@fontsource-variable/oswald';
import '@fontsource-variable/pixelify-sans';
import '@fontsource-variable/playfair-display';

const readLocale = async (): Promise<Locale> =>
  getPreferredLocale({
    acceptLanguage: (await headers()).get('accept-language'),
    saved: (await cookies()).get(LOCALE_COOKIE)?.value,
  });

export const generateMetadata = async (): Promise<Metadata> => {
  const { shell } = messagesByLocale[await readLocale()];
  return {
    title: shell.brand,
    description: shell.description,
    robots: { index: false },
  };
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const locale = await readLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: colorModeScript }}
          nonce={nonce}
          suppressHydrationWarning
        />
      </head>
      <body>
        <AppProviders locale={locale}>
          <AppHeader />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
