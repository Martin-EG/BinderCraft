import type { Card } from '@bindercraft/domain';

import { ItemButton, ItemDetail, ItemName } from './CardPickerItem.styles';

interface CardPickerItemProps {
  readonly card: Card;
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
  const detail = [card.setName, card.collectorNumber].filter(Boolean).join(' · ');
  const detailElement = detail ? <ItemDetail>{detail}</ItemDetail> : null;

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
      <ItemName>{card.name}</ItemName>
      {detailElement}
    </ItemButton>
  );
};
