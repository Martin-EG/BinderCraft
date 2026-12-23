import { RevisionConflictError } from '@bindercraft/shared/saving';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import type { BinderRepository } from '../types/repository';
import { trackSave } from './pendingSave';

export const saveWorkspace = async (repository: BinderRepository): Promise<void> => {
  const { session } = useWorkspaceStore.getState();
  if (!session) return;
  const { present } = session.history;
  const isSameSession = (): boolean =>
    useWorkspaceStore.getState().session?.history.present.id === present.id;

  useWorkspaceStore.setState({ saveStatus: 'saving' });
  try {
    const { revision } = await trackSave(
      present,
      repository.save({ ...present, revision: session.revision }),
    );
    if (!isSameSession()) return;
    useWorkspaceStore.setState((state) => ({
      saveStatus: 'saved',
      session: state.session && {
        ...state.session,
        revision,
        savedBinder: present,
        failedBinder: null,
      },
    }));
  } catch (error) {
    if (!isSameSession()) return;
    useWorkspaceStore.setState((state) => ({
      saveStatus: error instanceof RevisionConflictError ? 'conflict' : 'error',
      session: state.session && { ...state.session, failedBinder: present },
    }));
  }
};
