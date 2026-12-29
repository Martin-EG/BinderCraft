import { Notice } from '@bindercraft/shared/ui';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { ViewSwitch } from '@features/viewer/components/ViewSwitch';
import { useBinderView } from '@features/viewer/hooks/useBinderView';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { LeafCopyNotice } from './LeafCopyNotice';
import { PageBar } from './PageBar';
import { PageToolbars } from './PageToolbars';
import { SpreadNavigator } from './SpreadNavigator';
import { SpreadPages } from './SpreadPages';
import { SpreadThumbnails } from './SpreadThumbnails';
import { Stage, TurnArea } from './SpreadView.styles';
import { TurnButton } from './TurnButton';

export const SpreadView = () => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const { hasError } = useBinderArtwork(binder.id);
  const { changeView, hasFailed, view } = useBinderView();
  const { isPhone } = usePageNavigation();

  const artworkError = hasError ? (
    <Notice role="alert">{messages.artwork.loadError}</Notice>
  ) : null;

  const viewNotice = hasFailed ? (
    <Notice role="alert">{messages.viewer.unavailable}</Notice>
  ) : null;

  const content = isPhone ? (
    <>
      <SpreadPages />
      <PageBar />
    </>
  ) : (
    <>
      <TurnArea>
        <TurnButton direction="back" isFloating />
        <SpreadPages />
        <TurnButton direction="forward" isFloating />
      </TurnArea>
      <SpreadNavigator />
      <ViewSwitch onChange={changeView} view={view} />
      <PageToolbars />
      <SpreadThumbnails />
    </>
  );

  return (
    <Stage aria-label={binder.name}>
      {artworkError}
      {viewNotice}
      <LeafCopyNotice />
      {content}
    </Stage>
  );
};
