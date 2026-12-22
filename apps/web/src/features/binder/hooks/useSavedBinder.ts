import { useQuery } from '@tanstack/react-query';

import { binderRepository } from '../data/binderRepository';
import { binderKeys } from './binderKeys';

export const useSavedBinder = (binderId: string) =>
  useQuery({
    queryKey: binderKeys.saved(binderId),
    queryFn: () => binderRepository.get(binderId),
    gcTime: 0,
    retry: false,
  });
