import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { pickedCard } from '../testing/pickedCard';
import { CardImage } from './CardImage';

const setup = (card: typeof pickedCard | null = pickedCard) => {
  const { container } = renderFeature(
    <CardImage card={card} fallback="Fallback" size="small" />,
  );
  return container.querySelector('img');
};

describe('CardImage', () => {
  it('shows a placeholder until the image loads', () => {
    const image = setup();
    const getPlaceholder = () => document.querySelector('[data-skeleton]');
    expect(image).toHaveAttribute('src', expect.stringContaining('/low.webp'));
    expect(getPlaceholder()).toBeVisible();
    expect(screen.queryByText('Fallback')).not.toBeInTheDocument();
    if (image) fireEvent.load(image);

    expect(getPlaceholder()).toBeNull();
    expect(screen.queryByText('Fallback')).not.toBeInTheDocument();
  });

  it('shows the fallback when the image fails or does not exist', () => {
    const image = setup();
    if (image) fireEvent.error(image);
    expect(image).not.toBeInTheDocument();
    expect(screen.getByText('Fallback')).toBeVisible();

    expect(setup(null)).toBeNull();
  });
});
