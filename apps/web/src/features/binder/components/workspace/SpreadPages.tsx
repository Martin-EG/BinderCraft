import { LazyBinderViewer } from '@features/viewer/components/LazyBinderViewer';
import type { BinderView } from '@features/viewer/types/viewer';
import { useSpread } from '@features/workspace/hooks/useSpread';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { PageFaceView } from './PageFaceView';
import { InsideCover, OpenBinder } from './SpreadView.styles';

interface SpreadPagesProps {
  readonly onFailure: () => void;
  readonly view: BinderView;
}

export const SpreadPages = ({ onFailure, view }: SpreadPagesProps) => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const { left, right } = useSpread();
  if (view === 'spatial') return <LazyBinderViewer onFailure={onFailure} />;

  const pages = [
    { ...left, key: 'left' },
    { ...right, key: 'right' },
  ];
  const pageElements = pages.map(({ face, key, leafIndex }) =>
    face ? (
      <PageFaceView face={face} key={key} leafNumber={leafIndex + 1} />
    ) : (
      <InsideCover key={key}>{messages.workspace.insideCover}</InsideCover>
    ),
  );
  return <OpenBinder $color={binder.coverColor}>{pageElements}</OpenBinder>;
};
