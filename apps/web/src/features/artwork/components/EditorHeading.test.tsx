import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { EditorHeading } from './EditorHeading';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

it('names the page being designed', () => {
  renderWithDesign(
    <EditorHeading
      binderHref="/binders/1"
      hasUnsavedChanges={false}
      history={{ canRedo: false, canUndo: false, redo: vi.fn(), undo: vi.fn() }}
      leafNumber={3}
      side="back"
    />,
  );

  expect(screen.getByRole('heading', { name: 'Art across pockets' })).toBeVisible();
  expect(screen.getByText(/Leaf 3 · back/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/binders/1');
});
