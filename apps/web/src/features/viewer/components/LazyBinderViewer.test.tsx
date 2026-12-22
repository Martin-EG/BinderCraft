import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LazyBinderViewer } from './LazyBinderViewer';

vi.mock('./BinderViewer', () => ({ BinderViewer: () => <p>Scene</p> }));

describe('LazyBinderViewer', () => {
  it('announces loading before the scene appears', async () => {
    render(<LazyBinderViewer onFailure={vi.fn()} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');

    expect(await screen.findByText('Scene')).toBeVisible();
  });
});
