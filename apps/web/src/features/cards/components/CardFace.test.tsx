import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { pickedCard } from '../testing/pickedCard';
import { CardFace } from './CardFace';

describe('CardFace', () => {
  it('identifies a card without artwork', () => {
    renderFeature(<CardFace card={{ id: 'sample-1', name: 'Mossfang' }} />);

    expect(screen.getByText('Mossfang')).toBeVisible();
  });

  it('requests the large catalog image', () => {
    const { container } = renderFeature(<CardFace card={pickedCard} />);

    expect(container.querySelector('img')?.src).toContain('/high.webp');
  });
});
