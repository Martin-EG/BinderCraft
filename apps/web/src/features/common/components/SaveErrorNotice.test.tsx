import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { SaveErrorNotice } from './SaveErrorNotice';

const show = (error: Error | null) =>
  renderWithDesign(<SaveErrorNotice error={error} fallback="Not saved." />);

describe('SaveErrorNotice', () => {
  it.each([
    ['PT413', 'Your account is full.'],
    ['PT429', 'Too many changes at once.'],
    ['other', 'Not saved.'],
  ])('explains the failure %s', (code, message) => {
    show(Object.assign(new Error('Failed'), { code }));

    expect(screen.getByRole('alert')).toHaveTextContent(message);
  });

  it('stays hidden without a failure', () => {
    show(null);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
