import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import type { BinderRepository } from '../types/repository';
import { getPendingSave, trackSave } from './pendingSave';

export const flushWorkspace = async (repository: BinderRepository): Promise<void> => {
  const { saveStatus, session } = useWorkspaceStore.getState();
  if (!session || saveStatus === 'conflict') return;
  const { present } = session.history;
  const isSaving = saveStatus === 'saving';
  const active = getPendingSave();
  if (present === session.savedBinder || (isSaving && present === active.binder)) return;

  const saveLatest = async () => {
    const activeRevision = isSaving ? await active.revision : null;
    return repository.save({ ...present, revision: activeRevision ?? session.revision });
  };
  await trackSave(present, saveLatest()).catch(() => undefined);
};
