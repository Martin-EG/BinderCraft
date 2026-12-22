import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { CardPickerItem } from './CardPickerItem';

const card = { id: 'a', name: 'Mossfang', setName: 'Forest', collectorNumber: '1/9' };

describe('CardPickerItem', () => {
  it('shows printing details and emits selection and drag actions', async () => {
    const handlers = { onDragEnd: vi.fn(), onDragStart: vi.fn(), onToggle: vi.fn() };
    renderWithDesign(<CardPickerItem card={card} isSelected={false} {...handlers} />);
    const item = screen.getByRole('button', { name: /Mossfang/ });
    expect(item).toHaveTextContent('Forest · 1/9');

    await userEvent.click(item);
    fireEvent.dragStart(item, { dataTransfer: { setData: vi.fn() } });
    fireEvent.dragEnd(item);

    expect(handlers.onToggle).toHaveBeenCalledOnce();
    expect(handlers.onDragStart).toHaveBeenCalledOnce();
    expect(handlers.onDragEnd).toHaveBeenCalledOnce();
  });
});
