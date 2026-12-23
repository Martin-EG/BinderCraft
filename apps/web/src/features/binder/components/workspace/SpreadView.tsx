import { Notice } from '@bindercraft/shared/ui';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { ViewSwitch } from '@features/viewer/components/ViewSwitch';
import { useBinderView } from '@features/viewer/hooks/useBinderView';
import { useSpread } from '@features/workspace/hooks/useSpread';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { LeafToolbar } from './LeafToolbar';
import { SpreadNavigator } from './SpreadNavigator';
import { SpreadPages } from './SpreadPages';
import { SpreadThumbnails } from './SpreadThumbnails';
import { LeafToolbars, Stage } from './SpreadView.styles';

export const SpreadView = () => {
  const messages = useMessages();
  const { binder, isReadOnly } = useWorkspaceBinder();
  const { left, right } = useSpread();
  const { hasError } = useBinderArtwork(binder.id);
  const { changeView, hasFailed, reportFailure, view } = useBinderView();
  const pages = [
    { ...left, key: 'left' },
    { ...right, key: 'right' },
  ];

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

  const toolbars = isReadOnly ? null : <LeafToolbars>{toolbarElements}</LeafToolbars>;

  const artworkError = hasError ? (
    <Notice role="alert">{messages.artwork.loadError}</Notice>
  ) : null;

  const viewNotice = hasFailed ? (
    <Notice role="alert">{messages.viewer.unavailable}</Notice>
  ) : null;

  return (
    <Stage aria-label={binder.name}>
      {artworkError}
      {viewNotice}
      <SpreadPages onFailure={reportFailure} view={view} />
      <ViewSwitch onChange={changeView} view={view} />
      {toolbars}
      <SpreadNavigator />
      <SpreadThumbnails />
    </Stage>
  );
};
