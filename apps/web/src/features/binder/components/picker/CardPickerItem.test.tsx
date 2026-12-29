import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { Card } from '@bindercraft/domain';
import { pickedCard } from '@features/cards/testing/pickedCard';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { CardPickerItem } from './CardPickerItem';

const card = { id: 'a', name: 'Mossfang', setName: 'Forest', collectorNumber: '1/9' };

describe('CardPickerItem', () => {
  it('shows printing details and emits selection and drag actions', async () => {
    const handlers = { onDragEnd: vi.fn(), onDragStart: vi.fn(), onToggle: vi.fn() };
    renderWithCards(<CardPickerItem card={card} isSelected={false} {...handlers} />);
    const item = screen.getByRole('button', { name: /Mossfang/ });
    expect(item).toHaveTextContent('Forest · 1/9');

    await userEvent.click(item);
    fireEvent.dragStart(item, { dataTransfer: { setData: vi.fn() } });
    fireEvent.dragEnd(item);

    expect(handlers.onToggle).toHaveBeenCalledOnce();
    expect(handlers.onDragStart).toHaveBeenCalledOnce();
    expect(handlers.onDragEnd).toHaveBeenCalledOnce();
  });

  it('shows the catalog image or says that it is missing', () => {
    const handlers = { onDragEnd: vi.fn(), onDragStart: vi.fn(), onToggle: vi.fn() };
    const { catalog } = pickedCard;
    const missing = {
      ...pickedCard,
      catalog: catalog && { ...catalog, imageUrl: null },
    };
    const { container } = renderWithCards(
      <>
        <CardPickerItem card={pickedCard} isSelected {...handlers} />
        <CardPickerItem card={missing} isSelected {...handlers} />
      </>,
    );

    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(screen.getByText('Old set · 4/102 · No image')).toBeVisible();
  });

  it('says that a Spanish card shows an English image', () => {
    const handlers = { onDragEnd: vi.fn(), onDragStart: vi.fn(), onToggle: vi.fn() };
    const { catalog } = pickedCard;
    const spanish: Card = {
      ...pickedCard,
      catalog: catalog && { ...catalog, language: 'es' },
    };
    renderWithCards(<CardPickerItem card={spanish} isSelected {...handlers} />);

    expect(screen.getByRole('button')).toHaveTextContent('4/102 · Image in English');
  });
});
