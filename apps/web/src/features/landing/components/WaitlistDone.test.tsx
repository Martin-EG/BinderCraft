import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { WaitlistDone } from './WaitlistDone';

it('takes the focus so that the result is read aloud', () => {
  renderWithDesign(<WaitlistDone description="We will write to you." title="Done" />);

  expect(screen.getByRole('status')).toHaveFocus();
  expect(screen.getByRole('status')).toHaveTextContent('We will write to you.');
});
