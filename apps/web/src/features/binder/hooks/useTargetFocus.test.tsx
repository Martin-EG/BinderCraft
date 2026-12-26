import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { expect, it } from 'vitest';

import { useTargetFocus } from './useTargetFocus';

interface TargetProps {
  readonly hasOpener: boolean;
  readonly isTarget: boolean;
}

const Target = ({ hasOpener, isTarget }: TargetProps) => {
  const button = useRef<HTMLButtonElement>(null);
  useTargetFocus(button, isTarget);
  return (
    <>
      <button ref={button} type="button">
        Pocket
      </button>
      {hasOpener ? <button type="button">Opener</button> : null}
    </>
  );
};

it('takes the focus of a button that is gone', () => {
  const { rerender } = render(<Target hasOpener isTarget={false} />);
  screen.getByRole('button', { name: 'Opener' }).focus();
  rerender(<Target hasOpener={false} isTarget />);

  expect(screen.getByRole('button', { name: 'Pocket' })).toHaveFocus();
});

it('leaves the focus on a button that stays', () => {
  const { rerender } = render(<Target hasOpener isTarget={false} />);
  const opener = screen.getByRole('button', { name: 'Opener' });
  opener.focus();
  rerender(<Target hasOpener isTarget />);

  expect(opener).toHaveFocus();
});
