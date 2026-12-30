import { useQuery } from '@tanstack/react-query';

import { fetchSharedBinder } from '../data/fetchSharedBinder';
import { shareKeys } from './shareKeys';

const MINUTE = 60 * 1000;
// Notices a link that was turned off and renews the access to the pictures.
const REFRESH_INTERVAL = 8 * MINUTE;

export const useSharedBinder = (token: string) =>
  useQuery({
    queryKey: shareKeys.view(token),
    queryFn: () => fetchSharedBinder(token),
    refetchInterval: REFRESH_INTERVAL,
    retry: false,
    staleTime: 5 * MINUTE,
  });
