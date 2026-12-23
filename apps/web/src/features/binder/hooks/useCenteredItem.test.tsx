import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useCenteredItem } from './useCenteredItem';

const List = ({ index }: { readonly index: number }) => (
  <ul ref={useCenteredItem<HTMLUListElement>(index)}>
    <li>First</li>
    <li>Second</li>
  </ul>
);

afterEach(() => vi.restoreAllMocks());

describe('useCenteredItem', () => {
  it('centers the current item whenever it changes', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40);
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(300);
    const { rerender } = render(<List index={5} />);
    expect(screen.getByRole('list').scrollLeft).toBe(0);

    rerender(<List index={1} />);
    expect(screen.getByRole('list').scrollLeft).toBe(270);
  });
});
