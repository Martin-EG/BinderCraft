import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { pickedCard } from '../../testing/pickedCard';
import { CardImage } from './CardImage';

const setup = (card: typeof pickedCard | null = pickedCard) => {
  const { container } = renderWithDesign(
    <CardImage card={card} fallback="Fallback" size="small" />,
  );
  return container.querySelector('img');
};

describe('CardImage', () => {
  it('replaces the fallback when the image loads', () => {
    const image = setup();
    expect(image).toHaveAttribute('src', expect.stringContaining('/low.webp'));
    expect(screen.getByText('Fallback')).toBeVisible();
    if (image) fireEvent.load(image);

    expect(screen.queryByText('Fallback')).not.toBeInTheDocument();
  });

  it('keeps the fallback when the image fails or does not exist', () => {
    const image = setup();
    if (image) fireEvent.error(image);
    expect(image).not.toBeInTheDocument();
    expect(screen.getByText('Fallback')).toBeVisible();

    expect(setup(null)).toBeNull();
  });
});
