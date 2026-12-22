import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';
import { createTestImage } from '@features/artwork/testing/createTestImage';

import { CardPhotoFields } from './CardPhotoFields';

const setup = (overrides: object) => {
  const photo = {
    error: null,
    framing: { zoom: 100, horizontal: 50, vertical: 50 },
    getChange: () => ({ type: 'keep' }) as const,
    hasLoadError: false,
    image: null,
    isLoading: false,
    remove: vi.fn(),
    select: vi.fn(),
    setFraming: vi.fn(),
    ...overrides,
  };
  renderWithDesign(<CardPhotoFields photo={photo} />);
  return photo;
};

describe('CardPhotoFields', () => {
  it('hides crop controls until a photo is ready', () => {
    setup({ isLoading: true });

    expect(screen.getByRole('status')).toHaveTextContent('Loading photo');
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });

  it('crops and removes a photo', async () => {
    const { remove } = setup({ image: createTestImage() });
    expect(screen.getByRole('img', { name: 'Cropped card photo' })).toBeVisible();
    expect(screen.getAllByRole('slider')).toHaveLength(3);
    await userEvent.click(screen.getByRole('button', { name: 'Remove photo' }));

    expect(remove).toHaveBeenCalledOnce();
  });

  it('explains a photo that cannot be opened', () => {
    setup({ hasLoadError: true });

    expect(screen.getByRole('alert')).toHaveTextContent('still change the details');
  });
});
