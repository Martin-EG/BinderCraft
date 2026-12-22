import { useQuery } from '@tanstack/react-query';

import { loadSavedDesign } from '../data/loadSavedDesign';
import { artworkKeys } from './artworkKeys';

export const useSavedDesign = (binderId: string, faceId: string) =>
  useQuery({
    queryKey: artworkKeys.saved(faceId),
    queryFn: () => loadSavedDesign(binderId, faceId),
    gcTime: 0,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Infinity,
  });
