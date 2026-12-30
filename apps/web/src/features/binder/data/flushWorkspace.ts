import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import type { BinderRepository } from '../types/repository';
import { hasUnsavedChanges } from './hasUnsavedChanges';
import { getPendingSave, trackSave } from './pendingSave';
import { saveOverUnconfirmed } from './saveOverUnconfirmed';

export const flushWorkspace = async (repository: BinderRepository): Promise<void> => {
  const { saveStatus, session } = useWorkspaceStore.getState();
  if (!session || saveStatus === 'conflict') return;
  const { present } = session.history;
  const isSaving = saveStatus === 'saving';
  const active = getPendingSave();
  const isSent = isSaving && present === active.binder;
  if (!hasUnsavedChanges(session) || isSent) return;

  const sending = isSaving && active.binder ? [active.binder] : [];
  const saveLatest = async () => {
    const activeRevision = isSaving ? await active.revision : null;
    return saveOverUnconfirmed(repository, {
      binder: present,
      revision: activeRevision ?? session.revision,
      unconfirmed: activeRevision === null ? [...session.unconfirmed, ...sending] : [],
    });
  };
  await trackSave(present, saveLatest()).catch(() => undefined);
};
