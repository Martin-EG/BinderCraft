import { useQuery } from '@tanstack/react-query';

import type { SavedDesignAddress } from '../data/loadSavedDesign';
import { loadSavedDesign } from '../data/loadSavedDesign';
import { artworkKeys } from './artworkKeys';

export const useSavedDesign = (address: SavedDesignAddress) =>
  useQuery({
    queryKey: artworkKeys.saved(address.designId),
    queryFn: () => loadSavedDesign(address),
    gcTime: 0,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Infinity,
  });
