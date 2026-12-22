import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ArtworkLoading } from './ArtworkLoading';

it('announces that the editor is loading', () => {
  renderWithDesign(<ArtworkLoading />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading');
});
