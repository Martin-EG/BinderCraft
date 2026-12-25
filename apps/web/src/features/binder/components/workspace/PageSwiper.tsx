import type { CSSProperties } from 'react';

import { getPageAt } from '@features/workspace/data/getPageAt';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { usePageSwipe } from '../../hooks/usePageSwipe';
import { PageFaceView } from './PageFaceView';
import { SwipePage, SwipeTrack } from './PageSwiper.styles';

const OFFSETS = [-1, 0, 1];

export const PageSwiper = () => {
  const { binder } = useWorkspaceBinder();
  const { index } = usePageNavigation();
  const handlers = usePageSwipe();

  const pageElements = OFFSETS.map((offset) => {
    const page = getPageAt(binder, index + offset);
    if (!page) return null;
    const isHidden = offset !== 0;
    return (
      <SwipePage
        aria-hidden={isHidden}
        inert={isHidden}
        key={page.face.id}
        style={{ '--page-offset': offset } as CSSProperties}
      >
        <PageFaceView face={page.face} leafNumber={page.leafIndex + 1} />
      </SwipePage>
    );
  });

  return <SwipeTrack {...handlers}>{pageElements}</SwipeTrack>;
};
