import type { Binder, BinderTemplate } from '@bindercraft/domain';
import { getTemplate } from '@bindercraft/domain';

import { useWorkspaceStore } from '../data/workspaceStore';

interface WorkspaceBinder {
  readonly binder: Binder;
  readonly isReadOnly: boolean;
  readonly template: BinderTemplate;
}

export const useWorkspaceBinder = (): WorkspaceBinder => {
  const binder = useWorkspaceStore(({ session }) => session?.history.present);
  const isReadOnly = useWorkspaceStore((state) => state.isReadOnly);
  if (!binder) throw new Error('useWorkspaceBinder requires an open workspace');
  return {
    binder,
    isReadOnly,
    template: getTemplate(binder.templateKey, binder.templateVersion),
  };
};
