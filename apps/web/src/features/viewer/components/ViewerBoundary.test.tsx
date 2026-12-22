import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ViewerBoundary } from './ViewerBoundary';

const Broken = () => {
  throw new Error('Scene failed');
};

afterEach(() => vi.restoreAllMocks());

describe('ViewerBoundary', () => {
  it('reports a scene that cannot render', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onFailure = vi.fn();
    const { container } = render(
      <ViewerBoundary onFailure={onFailure}>
        <Broken />
      </ViewerBoundary>,
    );

    expect(onFailure).toHaveBeenCalledOnce();
    expect(container).toBeEmptyDOMElement();
  });

  it('stays out of the way otherwise', () => {
    render(<ViewerBoundary onFailure={vi.fn()}>Scene</ViewerBoundary>);

    expect(screen.getByText('Scene')).toBeVisible();
  });
});
