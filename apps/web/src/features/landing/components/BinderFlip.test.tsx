import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { BinderFlip } from './BinderFlip';

it('describes the binder once and draws both sides of the turning page', () => {
  renderWithDesign(<BinderFlip />);
  const binder = screen.getByRole('img', { name: /^A binder page turns/ });

  expect(binder.querySelectorAll('svg')).toHaveLength(4);
  expect(binder.querySelectorAll('radialGradient')).toHaveLength(2);
});
