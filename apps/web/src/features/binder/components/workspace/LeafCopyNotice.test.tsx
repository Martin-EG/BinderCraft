import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { useLeafCopyStatus } from '../../hooks/useLeafCopyStatus';
import { LeafCopyNotice } from './LeafCopyNotice';

vi.mock('../../hooks/useLeafCopyStatus', () => ({ useLeafCopyStatus: vi.fn() }));

const show = (status: Partial<ReturnType<typeof useLeafCopyStatus>> = {}) => {
  vi.mocked(useLeafCopyStatus).mockReturnValue({
    hasError: false,
    isCopying: false,
    isFaceCopy: false,
    ...status,
  });
  renderWithDesign(<LeafCopyNotice />);
};
const isLeavingBlocked = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

beforeEach(() => vi.mocked(useLeafCopyStatus).mockReset());

describe('LeafCopyNotice', () => {
  it('announces a running copy and warns before leaving', () => {
    show({ isCopying: true });

    expect(screen.getByRole('status')).toHaveTextContent('Copying artwork');
    expect(isLeavingBlocked()).toBe(true);
  });

  it('explains missing artwork', () => {
    show({ hasError: true });

    expect(screen.getByRole('alert')).toHaveTextContent('may be missing artwork');
    expect(isLeavingBlocked()).toBe(false);
  });

  it('reports a failed face copy', () => {
    show({ hasError: true, isFaceCopy: true });
    expect(screen.getByRole('alert')).toHaveTextContent('The face could not be copied');
  });

  it('stays hidden otherwise', () => {
    show();

    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
