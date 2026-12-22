import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { CardFace } from './CardFace';

describe('CardFace', () => {
  it('identifies a card without artwork', () => {
    renderWithDesign(<CardFace cardId="sample-1" name="Mossfang" />);

    expect(screen.getByText('Mossfang')).toBeVisible();
  });
});
