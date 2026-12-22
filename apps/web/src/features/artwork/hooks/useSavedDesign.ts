import { useQuery } from '@tanstack/react-query';

import { loadSavedDesign } from '../data/loadSavedDesign';
import { artworkKeys } from './artworkKeys';

export const useSavedDesign = (binderId: string, designId: string) =>
  useQuery({
    queryKey: artworkKeys.saved(designId),
    queryFn: () => loadSavedDesign(binderId, designId),
    gcTime: 0,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Infinity,
  });
