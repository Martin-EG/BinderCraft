import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { EmptyPocketArt } from './EmptyPocketArt';

it('shows its symbols for the eyes only', () => {
  const { container } = renderWithDesign(<EmptyPocketArt symbols={['4', '0', '4']} />);

  expect(container).toHaveTextContent('404');
  expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
});
