import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { StyleRegistry } from './StyleRegistry';

vi.mock('next/navigation', () => ({ useServerInsertedHTML: vi.fn() }));

describe('StyleRegistry', () => {
  it('renders its content in the browser', () => {
    render(<StyleRegistry>Content</StyleRegistry>);

    expect(screen.getByText('Content')).toBeVisible();
  });
});
