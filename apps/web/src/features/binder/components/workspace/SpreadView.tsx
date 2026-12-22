import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { messages } from '@i18n/messages';

import { useSpread } from '../../hooks/useSpread';
import { useWorkspaceBinder } from '../../hooks/useWorkspaceBinder';
import { Notice } from '../common/Page.styles';
import { LeafToolbar } from './LeafToolbar';
import { PageFaceView } from './PageFaceView';
import { SpreadNavigator } from './SpreadNavigator';
import { InsideCover, LeafToolbars, OpenBinder, Stage } from './SpreadView.styles';

export const SpreadView = () => {
  const { binder } = useWorkspaceBinder();
  const { left, right } = useSpread();
  const { hasError } = useBinderArtwork(binder.id);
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
  const toolbarElements = pages.map(({ face, key, leafIndex }) =>
    face ? (
      <LeafToolbar
        artworkHref={`/binders/${binder.id}/art/${face.id}`}
        key={key}
        leafIndex={leafIndex}
        side={face.side}
      />
    ) : (
      <div key={key} />
    ),
  );

  const artworkError = hasError ? (
    <Notice role="alert">{messages.artwork.loadError}</Notice>
  ) : null;

  return (
    <Stage aria-label={binder.name}>
      {artworkError}
      <OpenBinder $color={binder.coverColor}>{pageElements}</OpenBinder>
      <LeafToolbars>{toolbarElements}</LeafToolbars>
      <SpreadNavigator />
    </Stage>
  );
};
