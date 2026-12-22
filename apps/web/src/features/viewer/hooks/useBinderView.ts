import { useState } from 'react';

import { isWebGlAvailable } from '../data/isWebGlAvailable';
import type { BinderView } from '../types/viewer';

export const useBinderView = () => {
  const [view, setView] = useState<BinderView>('flat');
  const [hasFailed, setHasFailed] = useState(false);

  const reportFailure = () => {
    setView('flat');
    setHasFailed(true);
  };
  const changeView = (nextView: BinderView) => {
    if (nextView === 'spatial' && !isWebGlAvailable()) {
      reportFailure();
      return;
    }
    setHasFailed(false);
    setView(nextView);
  };

  return { changeView, hasFailed, reportFailure, view };
};
