import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { colorModeScript } from '@bindercraft/shared/design/colorModeScript';
import { AppHeader } from '@features/shell/components/AppHeader';
import { AppProviders } from '@features/shell/components/AppProviders';
import { messages } from '@i18n/messages';

import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/caveat';
import '@fontsource-variable/cinzel';
import '@fontsource-variable/figtree';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/orbitron';
import '@fontsource-variable/oswald';
import '@fontsource-variable/pixelify-sans';
import '@fontsource-variable/playfair-display';

export const metadata: Metadata = {
  title: messages.shell.brand,
  description: messages.shell.description,
  robots: { index: false },
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorModeScript }} />
      </head>
      <body>
        <AppProviders>
          <AppHeader />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
