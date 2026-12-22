import { expect, it } from 'vitest';

import { renderWithDesign } from '../../testing';
import { Skeleton } from './Skeleton';

it('is hidden from assistive technology', () => {
  const { container } = renderWithDesign(<Skeleton />);

  expect(container.querySelector('[data-skeleton]')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
});
