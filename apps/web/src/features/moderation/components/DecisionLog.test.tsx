import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { testQueue } from '../testing/testQueue';
import { DecisionLog } from './DecisionLog';

describe('DecisionLog', () => {
  it('shows what was decided and by whom', () => {
    renderFeature(<DecisionLog decisions={testQueue.decisions} />);

    expect(screen.getByText('Blocked: Copies')).toBeVisible();
    expect(screen.getByText(/admin@example\.com · 2 reports closed/)).toBeVisible();
    expect(screen.getByText('Dismissed: Deleted binder gone')).toBeVisible();
    expect(screen.getByText(/SQL editor · 1 report closed/)).toBeVisible();
  });

  it('names a deleted account and an empty log', () => {
    const decisions = testQueue.decisions
      .slice(0, 1)
      .map((record) => ({ ...record, actorEmail: null }));
    const { rerender } = renderFeature(<DecisionLog decisions={decisions} />);
    expect(screen.getByText(/Deleted account/)).toBeVisible();

    rerender(<DecisionLog decisions={[]} />);
    expect(screen.getByText('No decisions yet.')).toBeVisible();
  });
});
