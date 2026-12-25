import { useIsBelow } from '@bindercraft/shared/design';

import { toPageIndex } from '../data/toPageIndex';
import { useWorkspaceStore } from '../data/workspaceStore';
import type { VisiblePage } from '../types/workspace';
import { useSpread } from './useSpread';
import { useWorkspaceBinder } from './useWorkspaceBinder';

export const usePageNavigation = () => {
  const { binder } = useWorkspaceBinder();
  const { goToSpread, index: spreadIndex, left, right, total: spreadCount } = useSpread();
  const goToPage = useWorkspaceStore((state) => state.goToPage);
  const side = useWorkspaceStore((state) => state.side);
  const isFlat = useWorkspaceStore(({ view }) => view === 'flat');
  const isPhone = useIsBelow('tablet');
  const isSinglePage = isPhone && isFlat;

  const visiblePage = side === 'left' ? left : right;
  const pages: readonly VisiblePage[] = isSinglePage ? [visiblePage] : [left, right];
  const { goTo, index, total } = isSinglePage
    ? {
        goTo: goToPage,
        index: toPageIndex({ side, spreadIndex }),
        total: binder.leaves.length * 2,
      }
    : { goTo: goToSpread, index: spreadIndex, total: spreadCount };

  return {
    canGoBack: index > 0,
    canGoForward: index < total - 1,
    goBack: () => goTo(index - 1),
    goForward: () => goTo(index + 1),
    index,
    isPhone,
    isSinglePage,
    pages,
    total,
  };
};
