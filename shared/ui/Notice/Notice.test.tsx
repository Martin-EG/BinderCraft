import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '../../testing';
import { Notice } from './Notice.styles';

it('announces a problem when used as an alert', () => {
  renderWithDesign(<Notice role="alert">Not saved</Notice>);

  expect(screen.getByRole('alert')).toHaveTextContent('Not saved');
});
