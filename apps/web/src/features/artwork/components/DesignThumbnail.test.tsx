import { fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { DesignThumbnail } from './DesignThumbnail';

it('shows a placeholder until the image loads', () => {
  const { container } = renderWithDesign(<DesignThumbnail url="https://files/art" />);
  const image = container.querySelector('img');
  expect(container.querySelector('[data-skeleton]')).toBeVisible();
  if (image) fireEvent.load(image);

  expect(container.querySelector('[data-skeleton]')).toBeNull();
});
