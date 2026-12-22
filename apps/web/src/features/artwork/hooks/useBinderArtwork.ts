import { useQuery } from '@tanstack/react-query';

import { loadBinderArtwork } from '../data/loadBinderArtwork';
import { artworkKeys } from './artworkKeys';

// Preview links last one hour, so they are renewed before they expire.
const REFRESH_INTERVAL = 50 * 60 * 1000;

export const useBinderArtwork = (binderId: string) => {
  const {
    data: artworks = [],
    isError,
    isPending,
  } = useQuery({
    queryKey: artworkKeys.binder(binderId),
    queryFn: () => loadBinderArtwork(binderId),
    refetchInterval: REFRESH_INTERVAL,
    staleTime: REFRESH_INTERVAL,
  });

  return {
    getArtworks: (faceId: string) =>
      artworks.filter(({ design }) => design.faceId === faceId),
    hasError: isError,
    isLoading: isPending,
  };
};
