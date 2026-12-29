import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';

import { ArtworkSourceContext } from '@features/artwork/hooks/useArtworkSource';
import { CardCollectionProvider } from '@features/cards/components/CardCollectionProvider';
import { CardSourceContext } from '@features/cards/hooks/useCardSource';

import { toArtworkSource } from '../data/toArtworkSource';
import { toCardSource } from '../data/toCardSource';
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
  const artworkSource = useMemo(() => toArtworkSource(shared), [shared]);
  const cardSource = useMemo(() => toCardSource(shared), [shared]);

  useEffect(() => {
    void client.invalidateQueries();
  }, [artworkSource, cardSource, client]);

  return (
    <QueryClientProvider client={client}>
      <CardSourceContext value={cardSource}>
        <ArtworkSourceContext value={artworkSource}>
          <CardCollectionProvider>{children}</CardCollectionProvider>
        </ArtworkSourceContext>
      </CardSourceContext>
    </QueryClientProvider>
  );
};
