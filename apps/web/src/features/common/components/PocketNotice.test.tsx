import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { PocketNotice } from './PocketNotice';

it('names the page, explains it and keeps what follows', async () => {
  const { container } = renderWithDesign(
    <PocketNotice description="Nothing here." title="Gone">
      <a href="/">Home</a>
    </PocketNotice>,
  );

  expect(screen.getByRole('heading', { level: 1, name: 'Gone' })).toBeVisible();
  expect(screen.getByText('Nothing here.')).toBeVisible();
  expect(container).toHaveTextContent('???');
  expect(screen.getByRole('link', { name: 'Home' })).toBeVisible();
  expect(await getAxeViolations(container)).toEqual([]);
});
