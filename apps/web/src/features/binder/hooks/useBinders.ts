import { useQuery } from '@tanstack/react-query';

import { binderRepository } from '../data/binderRepository';
import { readAfterSave } from '../data/pendingSave';
import { binderKeys } from './binderKeys';

export const useBinders = () =>
  useQuery({
    queryKey: binderKeys.all,
    queryFn: () => readAfterSave(binderRepository.list),
  });
