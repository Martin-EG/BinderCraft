import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, renderHook } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';

import { DesignProvider } from '@bindercraft/shared/design';

const createWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
  });
  return function FeatureWrapper({ children }: { readonly children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <DesignProvider>{children}</DesignProvider>
      </QueryClientProvider>
    );
  };
};

export const renderFeature = (element: ReactElement) =>
  render(element, { wrapper: createWrapper() });

export const renderFeatureHook = <Result,>(callback: () => Result) =>
  renderHook(callback, { wrapper: createWrapper() });
