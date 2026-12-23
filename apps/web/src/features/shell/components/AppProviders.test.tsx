import { useQueryClient } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { useTheme } from 'styled-components';
import { describe, expect, it, vi } from 'vitest';

import { AppProviders } from './AppProviders';

vi.mock('next/navigation', () => ({ useServerInsertedHTML: vi.fn() }));

const Consumer = () => {
  const theme = useTheme();
  const isReady = Boolean(useQueryClient()) && Boolean(theme?.colors);
  return <p>{isReady ? 'Ready' : 'Missing'}</p>;
};

describe('AppProviders', () => {
  it('provides server state and theme contexts', () => {
    render(
      <AppProviders locale="en">
        <Consumer />
      </AppProviders>,
    );

    expect(screen.getByText('Ready')).toBeVisible();
  });
});
