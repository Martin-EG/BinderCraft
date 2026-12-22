import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('shows guidance and the next action', async () => {
    const { container } = renderWithDesign(
      <EmptyState
        action={<button>Create</button>}
        description="Start here."
        title="Empty"
      />,
    );

    expect(screen.getByRole('heading', { name: 'Empty' })).toBeVisible();
    expect(screen.getByText('Start here.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Create' })).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);
  });
});
