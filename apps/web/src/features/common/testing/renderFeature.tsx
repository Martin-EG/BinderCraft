import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, renderHook } from '@testing-library/react';
import type { ComponentType, ReactElement, ReactNode } from 'react';
import { Fragment } from 'react';

import { DesignProvider } from '@bindercraft/shared/design';

type FeatureProvider = ComponentType<{ readonly children: ReactNode }>;

const createWrapper = (Provider: FeatureProvider = Fragment) => {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
  });
  return function FeatureWrapper({ children }: { readonly children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <DesignProvider>
          <Provider>{children}</Provider>
        </DesignProvider>
      </QueryClientProvider>
    );
  };
};

export const renderFeature = (element: ReactElement, Provider?: FeatureProvider) =>
  render(element, { wrapper: createWrapper(Provider) });

export const renderFeatureHook = <Result,>(
  callback: () => Result,
  Provider?: FeatureProvider,
) => renderHook(callback, { wrapper: createWrapper(Provider) });
