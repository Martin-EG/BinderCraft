'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { DesignProvider } from '@bindercraft/shared/design';
import { LocaleProvider } from '@i18n/LocaleProvider';
import type { Locale } from '@i18n/types/locale';

import { StyleRegistry } from './StyleRegistry';

interface AppProvidersProps {
  readonly children: ReactNode;
  readonly locale: Locale;
}

export const AppProviders = ({ children, locale }: AppProvidersProps) => {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { networkMode: 'always' } } }),
  );

  return (
    <StyleRegistry>
      <QueryClientProvider client={queryClient}>
        <LocaleProvider initialLocale={locale}>
          <DesignProvider>{children}</DesignProvider>
        </LocaleProvider>
      </QueryClientProvider>
    </StyleRegistry>
  );
};
