import { useEffect } from 'react';

import { binderRepository } from '../data/binderRepository';
import { startSaveRetry } from '../data/startSaveRetry';

export const useSaveRetry = (): void => {
  useEffect(() => startSaveRetry(binderRepository), []);
};
