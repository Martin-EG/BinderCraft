import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { cardRepository } from '@features/cards/data/cardRepository';
import { photoCard } from '@features/cards/testing/photoCard';
import { renderFeature } from '@features/common/testing/renderFeature';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { CardDialog } from './CardDialog';

const fill = (name: string, value: string) =>
  userEvent.type(screen.getByRole('textbox', { name }), value);
const save = () => userEvent.click(screen.getByRole('button', { name: 'Save' }));

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('CardDialog', () => {
  it('saves the card details and closes', async () => {
    const onClose = vi.fn();
    renderFeature(<CardDialog card={null} onClose={onClose} />);
    await save();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a card name');

    await fill('Card name', 'Nova');
    await fill('Set (optional)', 'Skies');
    await fill('Number (optional)', '7/80');
    await save();

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect((await cardRepository.list())[0]).toMatchObject({
      name: 'Nova',
      setName: 'Skies',
      collectorNumber: '7/80',
    });
  });

  it('keeps the values when saving fails', async () => {
    vi.spyOn(cardRepository, 'save').mockRejectedValue(new Error('Quota exceeded'));
    const onClose = vi.fn();
    renderFeature(<CardDialog card={null} onClose={onClose} />);
    await fill('Card name', 'Nova');
    await save();

    expect(await screen.findByRole('alert')).toHaveTextContent('not saved');
    expect(screen.getByRole('textbox', { name: 'Card name' })).toHaveValue('Nova');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('changes the crop of a saved photo', async () => {
    vi.stubGlobal('createImageBitmap', async () =>
      Object.assign(createSplitCanvas(300, 200, ['red']), { close: vi.fn() }),
    );
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:photo');
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
    await cardRepository.save(photoCard);
    const onClose = vi.fn();
    const { baseElement } = renderFeature(
      <CardDialog card={photoCard} onClose={onClose} />,
    );
    const zoom = await screen.findByRole('slider', { name: 'Zoom' });
    expect(zoom).toHaveValue('150');
    expect(await getAxeViolations(baseElement)).toEqual([]);
    fireEvent.change(zoom, { target: { value: '250' } });
    await save();

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    const [card] = await cardRepository.list();
    expect(card?.photo?.framing).toEqual({ ...photoCard.photo.framing, zoom: 250 });
    expect(card?.photo?.assetId).not.toBe('photo-asset');
  });
});
