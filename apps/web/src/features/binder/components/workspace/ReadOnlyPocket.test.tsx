import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { testFit } from '../../testing/pocketFit';
import { renderFeature } from '../../testing/renderFeature';
import { ReadOnlyPocket } from './ReadOnlyPocket';

const rect = { left: 0, top: 0, width: 0.3, height: 0.3 };

describe('ReadOnlyPocket', () => {
  it('describes its content without offering an action', () => {
    renderFeature(
      <ReadOnlyPocket
        card={{ id: 'sample-1', name: 'Mossfang' }}
        isLoading={false}
        number={3}
        fit={testFit}
        rect={rect}
      />,
    );

    expect(screen.getByRole('img', { name: 'Pocket 3, Mossfang' })).toBeVisible();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('describes artwork', () => {
    renderFeature(
      <ReadOnlyPocket
        artwork={<p>Art</p>}
        card={null}
        isLoading={false}
        number={1}
        fit={testFit}
        rect={rect}
      />,
    );

    expect(screen.getByRole('img', { name: 'Pocket 1, artwork' })).toBeVisible();
  });
});
