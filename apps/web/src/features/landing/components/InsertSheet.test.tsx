import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { InsertSheet } from './InsertSheet';

it('shows four pieces with cut marks on one sheet', () => {
  renderWithDesign(<InsertSheet />);
  const sheet = screen.getByRole('img', { name: /cut marks/ });

  expect(sheet.querySelectorAll('g[clip-path]')).toHaveLength(4);
});
