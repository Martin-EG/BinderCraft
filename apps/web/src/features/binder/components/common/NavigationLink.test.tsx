import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { NavigationLink } from './NavigationLink';

describe('NavigationLink', () => {
  it('stays a link while looking like a button', () => {
    renderWithDesign(<NavigationLink href="/binders/new">Create</NavigationLink>);

    expect(screen.getByRole('link', { name: 'Create' })).toHaveAttribute(
      'href',
      '/binders/new',
    );
  });
});
