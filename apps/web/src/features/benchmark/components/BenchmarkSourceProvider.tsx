import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';

import { ArtworkSourceContext } from '@features/artwork/hooks/useArtworkSource';
import { CardCollectionProvider } from '@features/cards/components/CardCollectionProvider';
import { CardSourceContext } from '@features/cards/hooks/useCardSource';

import { toFixtureCards } from '../data/toFixtureCards';
import type { BenchmarkFixture } from '../types/benchmark';

interface BenchmarkSourceProviderProps {
  readonly children: ReactNode;
  readonly fixture: BenchmarkFixture;
}

const NO_ARTWORK = { loadArtwork: async () => [] };

// A separate cache keeps the made-up cards apart from the visitor's own account.
const createBenchmarkClient = () =>
  new QueryClient({
    defaultOptions: { queries: { networkMode: 'always', retry: false } },
  });

export const BenchmarkSourceProvider = ({
  children,
  fixture,
}: BenchmarkSourceProviderProps) => {
  const [client] = useState(createBenchmarkClient);
  const cardSource = useMemo(() => toFixtureCards(fixture), [fixture]);

  return (
    <QueryClientProvider client={client}>
      <CardSourceContext value={cardSource}>
        <ArtworkSourceContext value={NO_ARTWORK}>
          <CardCollectionProvider>{children}</CardCollectionProvider>
        </ArtworkSourceContext>
      </CardSourceContext>
    </QueryClientProvider>
  );
};
