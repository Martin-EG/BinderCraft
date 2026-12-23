import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

export const usePlacementConflict = () => ({
  cancel: useWorkspaceStore((state) => state.cancelConflict),
  confirm: useWorkspaceStore((state) => state.confirmConflict),
  conflict: useWorkspaceStore((state) => state.conflict),
});
