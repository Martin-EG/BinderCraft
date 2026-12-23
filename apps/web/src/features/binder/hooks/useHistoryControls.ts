import { useHistoryShortcuts } from '@bindercraft/shared/history';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

export const useHistoryControls = () => {
  const undo = useWorkspaceStore((state) => state.undo);
  const redo = useWorkspaceStore((state) => state.redo);
  const canUndo = useWorkspaceStore(({ session }) => !!session?.history.past.length);
  const canRedo = useWorkspaceStore(({ session }) => !!session?.history.future.length);
  useHistoryShortcuts(undo, redo);

  return { canRedo, canUndo, redo, undo };
};
