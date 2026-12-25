import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { expect, it } from 'vitest';

import { useSheetFocus } from './useSheetFocus';

const Panel = ({ isOpen }: { readonly isOpen: boolean }) => {
  const panel = useRef<HTMLDivElement>(null);
  useSheetFocus(panel, isOpen);
  return (
    <>
      <button type="button">Open</button>
      <button type="button">Other</button>
      <div data-testid="panel" ref={panel} tabIndex={-1} />
    </>
  );
};

it('takes the focus and returns it only when it still has it', () => {
  const { rerender } = render(<Panel isOpen={false} />);
  const opener = screen.getByRole('button', { name: 'Open' });
  opener.focus();
  rerender(<Panel isOpen />);
  expect(screen.getByTestId('panel')).toHaveFocus();

  rerender(<Panel isOpen={false} />);
  expect(opener).toHaveFocus();

  rerender(<Panel isOpen />);
  const other = screen.getByRole('button', { name: 'Other' });
  other.focus();
  rerender(<Panel isOpen={false} />);
  expect(other).toHaveFocus();
});

it('returns the focus when it leaves the page', () => {
  const opener = document.createElement('button');
  document.body.append(opener);
  opener.focus();
  const { unmount } = render(<Panel isOpen />);
  expect(screen.getByTestId('panel')).toHaveFocus();

  unmount();
  expect(opener).toHaveFocus();
  opener.remove();
});
