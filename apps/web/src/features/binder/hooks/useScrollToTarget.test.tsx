import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { mockScreenWidth } from '@bindercraft/shared/testing';

import { useScrollToTarget } from './useScrollToTarget';

const scrollIntoView = vi.fn();
const Target = ({ isTarget }: { readonly isTarget: boolean }) => (
  <div ref={useScrollToTarget<HTMLDivElement>(isTarget)} />
);

beforeEach(() => {
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});
afterEach(() => vi.restoreAllMocks());

describe('useScrollToTarget', () => {
  it('moves the target above the sheet of a small screen', () => {
    mockScreenWidth(390);
    const { rerender } = render(<Target isTarget={false} />);
    expect(scrollIntoView).not.toHaveBeenCalled();

    rerender(<Target isTarget />);
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ block: 'nearest' }),
    );
  });

  it('keeps the page still beside the card list of a wide screen', () => {
    mockScreenWidth(1280);
    render(<Target isTarget />);

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
