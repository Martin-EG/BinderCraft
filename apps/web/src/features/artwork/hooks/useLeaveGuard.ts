import { useState } from 'react';

export const useLeaveGuard = (hasUnsavedChanges: boolean) => {
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const guard = (action: () => void) => {
    if (hasUnsavedChanges) setPendingAction(() => action);
    else action();
  };
  const confirm = () => {
    setPendingAction(null);
    pendingAction?.();
  };

  return {
    cancel: () => setPendingAction(null),
    confirm,
    guard,
    isConfirming: pendingAction !== null,
  };
};
