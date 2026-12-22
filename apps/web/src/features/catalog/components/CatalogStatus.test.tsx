import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { CatalogStatus } from './CatalogStatus';

const setup = (overrides: Partial<ComponentProps<typeof CatalogStatus>>) => {
  const onRetry = vi.fn();
  renderWithDesign(
    <CatalogStatus
      canSearch
      count={0}
      hasError={false}
      isSearching={false}
      onRetry={onRetry}
      {...overrides}
    />,
  );
  return onRetry;
};

describe('CatalogStatus', () => {
  it.each([
    [{ canSearch: false }, 'choose a set'],
    [{ isSearching: true }, 'Searching'],
    [{ count: 1 }, '1 printing'],
    [{ count: 12 }, '12 printings'],
    [{}, 'No printings match'],
  ])('describes %j', (overrides, text) => {
    setup(overrides);

    expect(screen.getByRole('status')).toHaveTextContent(text);
  });

  it('offers a retry during an outage', async () => {
    const onRetry = setup({ hasError: true });
    expect(screen.getByRole('alert')).toHaveTextContent('still work');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledOnce();
  });
});
