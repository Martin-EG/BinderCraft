import type { Binder } from '@bindercraft/domain';
import { getCoverCardId, getTemplate } from '@bindercraft/domain';
import { getFaceSize, toRelativeRect } from '@bindercraft/geometry';
import { PlacedCard } from '@features/cards/components/PlacedCard';
import { getCoverSize } from '@features/viewer/data/coverSize';
import { fitCoverTitle } from '@features/viewer/data/fitCoverTitle';
import { getCoverLayout } from '@features/viewer/data/getCoverLayout';

import { CoverCardArea, CoverHinge, CoverSurface, CoverTitle } from './CoverFace.styles';

interface CoverFaceProps {
  readonly binder: Omit<Binder, 'id' | 'revision'>;
}

export const CoverFace = ({ binder }: CoverFaceProps) => {
  const { coverColor, hasCoverTitle, name, templateKey, templateVersion } = binder;
  const size = getCoverSize(
    getFaceSize(getTemplate(templateKey, templateVersion).geometry),
  );
  const cardId = getCoverCardId(binder);
  const { card, hinge, title } = getCoverLayout(size, {
    hasCard: cardId !== null,
    hasTitle: hasCoverTitle,
  });
  const cardElement =
    cardId && card ? (
      <CoverCardArea $rect={toRelativeRect(card, size)}>
        <PlacedCard cardId={cardId} />
      </CoverCardArea>
    ) : null;

  const renderTitle = () => {
    if (!title) return null;
    const { lines, size: textSize } = fitCoverTitle(name, title);
    return (
      <CoverTitle $fontShare={textSize / size.width} $rect={toRelativeRect(title, size)}>
        {lines.map((line, index) => (
          <span key={index}>{line}</span>
        ))}
      </CoverTitle>
    );
  };

  return (
    <CoverSurface $color={coverColor} $size={size} aria-hidden>
      <CoverHinge $rect={toRelativeRect(hinge, size)} />
      {cardElement}
      {renderTitle()}
    </CoverSurface>
  );
};
