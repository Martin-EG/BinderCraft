import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { pickedCard } from '../testing/pickedCard';
import { renderWithCards } from '../testing/renderWithCards';
import { CardFace } from './CardFace';

describe('CardFace', () => {
  it('identifies a card without artwork', () => {
    renderWithCards(<CardFace card={{ id: 'sample-1', name: 'Mossfang' }} />);

    expect(screen.getByText('Mossfang')).toBeVisible();
  });

  it('requests the large catalog image', () => {
    const { container } = renderWithCards(<CardFace card={pickedCard} />);

    expect(container.querySelector('img')?.src).toContain('/high.webp');
  });
});
