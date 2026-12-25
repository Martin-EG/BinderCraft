import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';
import type { BinderView } from '@features/workspace/types/workspace';

import { isWebGlAvailable } from '../data/isWebGlAvailable';

export const useBinderView = () => {
  const view = useWorkspaceStore((state) => state.view);
  const hasFailed = useWorkspaceStore((state) => state.hasViewFailed);
  const setView = useWorkspaceStore((state) => state.setView);

  const reportFailure = () => setView('flat', true);
  const changeView = (nextView: BinderView) => {
    if (nextView === 'spatial' && !isWebGlAvailable()) reportFailure();
    else setView(nextView);
  };

  return { changeView, hasFailed, reportFailure, view };
};
