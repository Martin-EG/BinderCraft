import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { InsertFrame } from './InsertFrame';

it('centers the insert inside its pocket', () => {
  renderWithDesign(
    <InsertFrame aperture={{ width: 100, height: 100 }} trim={{ width: 50, height: 100 }}>
      Art
    </InsertFrame>,
  );

  expect(screen.getByText('Art')).toHaveStyle({
    height: '100%',
    left: '25%',
    top: '0%',
    width: '50%',
  });
});
