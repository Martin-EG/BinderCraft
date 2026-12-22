'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { DesignProvider } from '@bindercraft/shared/design';

import { StyleRegistry } from './StyleRegistry';

interface AppProvidersProps {
  readonly children: ReactNode;
}

export const AppProviders = ({ children }: AppProvidersProps) => {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { networkMode: 'always' } } }),
  );

  return (
    <StyleRegistry>
      <QueryClientProvider client={queryClient}>
        <DesignProvider>{children}</DesignProvider>
      </QueryClientProvider>
    </StyleRegistry>
  );
};
