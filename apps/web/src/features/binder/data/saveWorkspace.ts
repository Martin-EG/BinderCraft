import type { Binder } from '@bindercraft/domain';
import { RevisionConflictError } from '@bindercraft/shared/saving';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import type { BinderRepository } from '../types/repository';
import { trackSave } from './pendingSave';
import { saveOverUnconfirmed } from './saveOverUnconfirmed';

export const saveWorkspace = async (repository: BinderRepository): Promise<void> => {
  const { session } = useWorkspaceStore.getState();
  if (!session) return;
  const { present } = session.history;
  const isSameSession = (): boolean =>
    useWorkspaceStore.getState().session?.history.present.id === present.id;

  const confirm = (savedBinder: Binder, revision: number): void => {
    if (!isSameSession()) return;
    useWorkspaceStore.setState((state) => ({
      session: state.session && {
        ...state.session,
        revision,
        savedBinder,
        failedBinder: null,
        unconfirmed: [],
      },
    }));
  };

  // A save that starts offline does not reach the database, so it needs no check later.
  const canArrive = navigator.onLine;
  useWorkspaceStore.setState({ saveStatus: 'saving' });
  try {
    const { revision } = await trackSave(
      present,
      saveOverUnconfirmed(repository, {
        binder: present,
        revision: session.revision,
        unconfirmed: session.unconfirmed,
        onConfirm: confirm,
      }),
    );
    confirm(present, revision);
    if (isSameSession()) useWorkspaceStore.setState({ saveStatus: 'saved' });
  } catch (error) {
    if (!isSameSession()) return;
    useWorkspaceStore.setState((state) => ({
      saveStatus: error instanceof RevisionConflictError ? 'conflict' : 'error',
      session: state.session && {
        ...state.session,
        failedBinder: present,
        unconfirmed: canArrive
          ? [...new Set([...state.session.unconfirmed, present])]
          : state.session.unconfirmed,
      },
    }));
  }
};
