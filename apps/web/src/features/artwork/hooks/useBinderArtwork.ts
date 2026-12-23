import { useQuery } from '@tanstack/react-query';

import { useBinderSource } from '@features/binder/hooks/useBinderSource';

import { artworkKeys } from './artworkKeys';

// Preview links last one hour, so they are renewed before they expire.
const REFRESH_INTERVAL = 50 * 60 * 1000;

export const useBinderArtwork = (binderId: string) => {
  const { loadArtwork } = useBinderSource();
  const {
    data: artworks = [],
    isError,
    isPending,
  } = useQuery({
    queryKey: artworkKeys.binder(binderId),
    queryFn: () => loadArtwork(binderId),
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
