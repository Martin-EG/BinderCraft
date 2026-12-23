import { useQuery } from '@tanstack/react-query';

import { fetchSharedBinder } from '../data/fetchSharedBinder';
import { shareKeys } from './shareKeys';

const MINUTE = 60 * 1000;
// Preview links last ten minutes, so they are renewed before they expire.
const REFRESH_INTERVAL = 8 * MINUTE;

export const useSharedBinder = (token: string) =>
  useQuery({
    queryKey: shareKeys.view(token),
    queryFn: () => fetchSharedBinder(token),
    refetchInterval: REFRESH_INTERVAL,
    retry: false,
    staleTime: 5 * MINUTE,
  });
