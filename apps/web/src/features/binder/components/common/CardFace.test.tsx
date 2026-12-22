import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { pickedCard } from '../../testing/pickedCard';
import { CardFace } from './CardFace';

describe('CardFace', () => {
  it('identifies a card without artwork', () => {
    renderWithDesign(<CardFace card={{ id: 'sample-1', name: 'Mossfang' }} />);

    expect(screen.getByText('Mossfang')).toBeVisible();
  });

  it('requests the large catalog image', () => {
    const { container } = renderWithDesign(<CardFace card={pickedCard} />);

    expect(container.querySelector('img')?.src).toContain('/high.webp');
  });
});
