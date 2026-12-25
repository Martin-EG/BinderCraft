import { getSpreads } from '@bindercraft/domain';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { toPageIndex } from '@features/workspace/data/toPageIndex';
import { useGoToPage } from '@features/workspace/hooks/useGoToPage';
import { useSpread } from '@features/workspace/hooks/useSpread';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { describeSpread } from '../../data/describeSpread';
import { useCenteredItem } from '../../hooks/useCenteredItem';
import { PageThumbnail } from './PageThumbnail';
import {
  Strip,
  ThumbnailButton,
  ThumbnailNavigation,
  ThumbnailSpread,
} from './SpreadThumbnails.styles';

interface SpreadThumbnailsProps {
  readonly onSelect?: () => void;
}

export const SpreadThumbnails = ({ onSelect }: SpreadThumbnailsProps) => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const { index: currentIndex } = useSpread();
  const goToPage = useGoToPage();
  const { getArtworks } = useBinderArtwork(binder.id);
  const strip = useCenteredItem<HTMLOListElement>(currentIndex);

  const thumbnailElements = getSpreads(binder).map((spread, index) => {
    const { left, right } = spread;
    const hasArtwork = [left, right].some(
      (face) => face !== null && getArtworks(face.id).length > 0,
    );
    return (
      <li key={right?.id ?? 'end'}>
        <ThumbnailButton
          aria-current={index === currentIndex}
          aria-label={describeSpread(messages, spread, index + 1, hasArtwork)}
          onClick={() => {
            goToPage(toPageIndex({ side: left ? 'left' : 'right', spreadIndex: index }));
            onSelect?.();
          }}
          type="button"
        >
          <ThumbnailSpread $color={binder.coverColor} aria-hidden>
            <PageThumbnail face={left} />
            <PageThumbnail face={right} />
          </ThumbnailSpread>
          {index + 1}
        </ThumbnailButton>
      </li>
    );
  });

  return (
    <ThumbnailNavigation aria-label={messages.workspace.thumbnails}>
      <Strip ref={strip}>{thumbnailElements}</Strip>
    </ThumbnailNavigation>
  );
};
