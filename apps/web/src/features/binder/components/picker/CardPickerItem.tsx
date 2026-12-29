import type { Card } from '@bindercraft/domain';
import { CardImage } from '@features/cards/components/CardImage';
import { hasEnglishImage } from '@features/catalog/data/hasEnglishImage';
import { useMessages } from '@i18n/useMessages';

import {
  ItemButton,
  ItemDetail,
  ItemName,
  ItemText,
  Thumbnail,
} from './CardPickerItem.styles';

interface CardPickerItemProps {
  readonly card: Omit<Card, 'id'>;
  readonly isSelected: boolean;
  readonly onDragEnd: () => void;
  readonly onDragStart: () => void;
  readonly onToggle: () => void;
}

export const CardPickerItem = ({
  card,
  isSelected,
  onDragEnd,
  onDragStart,
  onToggle,
}: CardPickerItemProps) => {
  const messages = useMessages();
  const isMissingImage = card.catalog?.imageUrl === null && !card.photo;
  const missingNote = isMissingImage ? messages.catalog.noImage : '';
  const imageNote = hasEnglishImage(card) ? messages.catalog.englishImage : missingNote;
  const hasImage = Boolean(card.catalog ?? card.photo);
  const detail = [card.game, card.setName, card.collectorNumber, imageNote]
    .filter(Boolean)
    .join(' · ');
  const detailElement = detail ? <ItemDetail>{detail}</ItemDetail> : null;
  const thumbnail = hasImage ? (
    <Thumbnail>
      <CardImage card={card} size="small" />
    </Thumbnail>
  ) : null;

  return (
    <ItemButton
      aria-pressed={isSelected}
      draggable
      onClick={onToggle}
      onDragEnd={onDragEnd}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', card.name);
        onDragStart();
      }}
      type="button"
    >
      {thumbnail}
      <ItemText>
        <ItemName>{card.name}</ItemName>
        {detailElement}
      </ItemText>
    </ItemButton>
  );
};
