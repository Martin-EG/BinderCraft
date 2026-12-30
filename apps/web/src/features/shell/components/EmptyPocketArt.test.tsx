import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { EmptyPocketArt } from './EmptyPocketArt';

it('spells 404 for the eyes only', () => {
  const { container } = renderWithDesign(<EmptyPocketArt />);

  expect(container).toHaveTextContent('404');
  expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
});
