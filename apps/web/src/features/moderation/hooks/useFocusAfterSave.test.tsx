import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { useFocusAfterSave } from './useFocusAfterSave';

const Heading = ({ savedAt }: { readonly savedAt: number | null }) => {
  const ref = useFocusAfterSave<HTMLHeadingElement>(savedAt);
  return (
    <h2 ref={ref} tabIndex={-1}>
      Open
    </h2>
  );
};

it('takes the focus only after something was saved', () => {
  const { rerender } = render(<Heading savedAt={null} />);
  expect(screen.getByRole('heading')).not.toHaveFocus();

  rerender(<Heading savedAt={1} />);
  expect(screen.getByRole('heading')).toHaveFocus();
});
