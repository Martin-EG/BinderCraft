import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { CardPhotoPreview } from './CardPhotoPreview';

it('shows the same crop that is saved', () => {
  renderWithDesign(
    <CardPhotoPreview
      framing={{ zoom: 200, horizontal: 100, vertical: 0 }}
      image={{ source: { width: 63, height: 88 }, url: 'blob:photo' }}
    />,
  );

  expect(screen.getByRole('img', { name: 'Cropped card photo' })).toHaveStyle({
    height: '200%',
    left: '-100%',
    top: '0%',
    width: '200%',
  });
});
