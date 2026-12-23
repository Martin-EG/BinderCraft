import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';

import { BinderSourceContext } from '@features/binder/hooks/useBinderSource';

import { toBinderSource } from '../data/toBinderSource';
import type { SharedBinder } from '../types/share';

interface SharedSourceProviderProps {
  readonly children: ReactNode;
  readonly shared: SharedBinder;
}

// A separate cache keeps shared content apart from the visitor's own account.
const createSharedClient = () =>
  new QueryClient({
    defaultOptions: { queries: { networkMode: 'always', retry: false } },
  });

export const SharedSourceProvider = ({ children, shared }: SharedSourceProviderProps) => {
  const [client] = useState(createSharedClient);
  const source = useMemo(() => toBinderSource(shared), [shared]);

  useEffect(() => {
    void client.invalidateQueries();
  }, [client, source]);

  return (
    <QueryClientProvider client={client}>
      <BinderSourceContext value={source}>{children}</BinderSourceContext>
    </QueryClientProvider>
  );
};
