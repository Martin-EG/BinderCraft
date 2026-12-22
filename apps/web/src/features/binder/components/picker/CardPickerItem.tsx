import type { Card } from '@bindercraft/domain';
import { messages } from '@i18n/messages';

import { CardImage } from '../common/CardImage';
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
  const isMissingImage = card.catalog?.imageUrl === null;
  const imageNote = isMissingImage ? messages.catalog.noImage : '';
  const detail = [card.setName, card.collectorNumber, imageNote]
    .filter(Boolean)
    .join(' · ');
  const detailElement = detail ? <ItemDetail>{detail}</ItemDetail> : null;
  const thumbnail = card.catalog ? (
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
