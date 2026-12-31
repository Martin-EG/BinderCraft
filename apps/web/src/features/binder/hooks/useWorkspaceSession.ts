import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { binderRepository } from '../data/binderRepository';
import { flushWorkspace } from '../data/flushWorkspace';
import { readAfterSave } from '../data/pendingSave';
import { binderKeys } from './binderKeys';
import { useAutosave } from './useAutosave';
import { useSaveRetry } from './useSaveRetry';
import { useUnsavedChangesWarning } from './useUnsavedChangesWarning';

type SessionStatus = 'loading' | 'missing' | 'error' | 'ready';

interface WorkspaceSessionControls {
  readonly status: SessionStatus;
  readonly reload: () => Promise<void>;
}

export const useWorkspaceSession = (binderId: string): WorkspaceSessionControls => {
  const open = useWorkspaceStore((state) => state.open);
  const close = useWorkspaceStore((state) => state.close);
  const isOpen = useWorkspaceStore(
    ({ session }) => session?.history.present.id === binderId,
  );
  const {
    data: binder,
    isError,
    refetch,
  } = useQuery({
    queryKey: binderKeys.detail(binderId),
    queryFn: () => readAfterSave(() => binderRepository.get(binderId)),
    gcTime: 0,
    retry: false,
    staleTime: Infinity,
  });
  useAutosave();
  useSaveRetry();
  useUnsavedChangesWarning();

  useEffect(() => {
    if (binder) open(binder);
    return () => {
      void flushWorkspace(binderRepository);
      close();
    };
  }, [binder, close, open]);

  const reload = async () => {
    const { data: latest } = await refetch();
    if (latest) open(latest);
  };

  const getStatus = (): SessionStatus => {
    if (isError) return 'error';
    if (binder === null) return 'missing';
    return isOpen ? 'ready' : 'loading';
  };

  return { status: getStatus(), reload };
};
