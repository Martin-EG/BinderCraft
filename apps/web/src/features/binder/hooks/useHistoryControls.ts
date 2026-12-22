import { useEffect } from 'react';

import { useWorkspaceStore } from '../data/workspaceStore';

const isEditingText = (target: EventTarget | null): boolean =>
  target instanceof HTMLInputElement && target.type !== 'radio';

export const useHistoryControls = () => {
  const undo = useWorkspaceStore((state) => state.undo);
  const redo = useWorkspaceStore((state) => state.redo);
  const canUndo = useWorkspaceStore(({ session }) => !!session?.history.past.length);
  const canRedo = useWorkspaceStore(({ session }) => !!session?.history.future.length);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isShortcut =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z';
      if (!isShortcut || isEditingText(event.target)) return;
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [redo, undo]);

  return { canRedo, canUndo, redo, undo };
};
