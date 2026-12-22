import { useQuery } from '@tanstack/react-query';

import { binderRepository } from '../data/binderRepository';
import { readAfterSave } from '../data/pendingSave';
import { binderKeys } from './binderKeys';

export const useSavedBinder = (binderId: string) =>
  useQuery({
    queryKey: binderKeys.saved(binderId),
    queryFn: () => readAfterSave(() => binderRepository.get(binderId)),
    gcTime: 0,
    retry: false,
  });
