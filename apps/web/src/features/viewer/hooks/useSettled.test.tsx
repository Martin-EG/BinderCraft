import { render } from '@testing-library/react';
import type { RefObject } from 'react';
import { StrictMode, useLayoutEffect } from 'react';
import { expect, it, vi } from 'vitest';

import { useSettled } from './useSettled';

const report = vi.fn();

const Child = ({ isSettled }: { readonly isSettled: RefObject<boolean> }) => {
  useLayoutEffect(() => {
    report(isSettled.current);
  }, [isSettled]);
  return null;
};
const Parent = ({ names }: { readonly names: readonly string[] }) => {
  const isSettled = useSettled();
  return names.map((name) => <Child isSettled={isSettled} key={name} />);
};

it('tells later children from the first ones', () => {
  const { rerender } = render(<Parent names={['first']} />, { wrapper: StrictMode });
  expect(report).not.toHaveBeenCalledWith(true);

  rerender(<Parent names={['first', 'second']} />);
  expect(report).toHaveBeenLastCalledWith(true);
});
