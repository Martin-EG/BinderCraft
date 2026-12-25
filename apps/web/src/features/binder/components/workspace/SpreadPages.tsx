import { LazyBinderViewer } from '@features/viewer/components/LazyBinderViewer';
import { useBinderView } from '@features/viewer/hooks/useBinderView';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { usePickerTarget } from '../../hooks/usePickerTarget';
import { PageFaceView } from './PageFaceView';
import { PageSwiper } from './PageSwiper';
import { InsideCover, OpenBinder } from './SpreadView.styles';

export const SpreadPages = () => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const { reportFailure, view } = useBinderView();
  const { isSinglePage, pages } = usePageNavigation();
  const { target } = usePickerTarget();
  if (view === 'spatial') {
    return <LazyBinderViewer onFailure={reportFailure} target={target} />;
  }

  const spreadElements = pages.map(({ face, leafIndex }) =>
    face ? (
      <PageFaceView face={face} key={face.side} leafNumber={leafIndex + 1} />
    ) : (
      <InsideCover key="cover">{messages.workspace.insideCover}</InsideCover>
    ),
  );
  const content = isSinglePage ? <PageSwiper /> : spreadElements;
  return <OpenBinder $color={binder.coverColor}>{content}</OpenBinder>;
};
