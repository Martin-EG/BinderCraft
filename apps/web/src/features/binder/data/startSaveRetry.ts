import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import type { BinderRepository } from '../types/repository';
import { getRetryDelay } from './getRetryDelay';
import { saveWorkspace } from './saveWorkspace';

export const startSaveRetry = (repository: BinderRepository): (() => void) => {
  let retries = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const schedule = (): void => {
    const delay = getRetryDelay(retries);
    // Offline, the browser announces when a retry can work, so none is spent now.
    if (delay === null || !navigator.onLine) return;
    timer = setTimeout(() => {
      retries += 1;
      void saveWorkspace(repository);
    }, delay);
  };
  const retryNow = (): void => {
    retries = 0;
    if (useWorkspaceStore.getState().saveStatus === 'error') {
      void saveWorkspace(repository);
    }
  };

  const unsubscribe = useWorkspaceStore.subscribe(({ saveStatus }, previous) => {
    if (saveStatus === previous.saveStatus) return;
    clearTimeout(timer);
    if (saveStatus === 'saved') retries = 0;
    if (saveStatus === 'error') schedule();
  });
  window.addEventListener('online', retryNow);

  return () => {
    clearTimeout(timer);
    unsubscribe();
    window.removeEventListener('online', retryNow);
  };
};
