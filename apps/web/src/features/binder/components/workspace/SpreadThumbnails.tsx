import { getSpreads } from '@bindercraft/domain';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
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

export const SpreadThumbnails = () => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const { goToSpread, index: currentIndex } = useSpread();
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
          onClick={() => goToSpread(index)}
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
