import { render, screen } from '@testing-library/react';
import styled from 'styled-components';
import { describe, expect, it } from 'vitest';

import { DesignProvider } from './DesignProvider';
import { darkColors, lightColors } from './tokens';

const Sample = styled.p`
  color: ${({ theme }) => theme.colors.text.primary};
`;

describe('DesignProvider', () => {
  it('provides the theme and both color contracts', () => {
    render(
      <DesignProvider>
        <Sample>Content</Sample>
      </DesignProvider>,
    );
    const styles = [...document.querySelectorAll('style')]
      .map((style) => style.outerHTML)
      .join('');

    expect(screen.getByText('Content')).toBeVisible();
    expect(styles).toContain(lightColors.surface.canvas);
    expect(styles).toContain(darkColors.surface.canvas);
    expect(styles).toContain('var(--color-text-primary)');
  });
});
