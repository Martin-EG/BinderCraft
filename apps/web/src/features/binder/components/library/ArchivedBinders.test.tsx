import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import type { Binder } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { ArchivedBinders } from './ArchivedBinders';

const renderTile = ({ id, name }: Binder) => <li key={id}>{name}</li>;

describe('ArchivedBinders', () => {
  it('stays folded until requested', async () => {
    const { container } = renderWithDesign(
      <ArchivedBinders binders={[buildBinder()]} renderTile={renderTile} />,
    );
    expect(screen.getByText('Test binder')).not.toBeVisible();

    await userEvent.click(screen.getByText('Archived binders (1)'));
    expect(screen.getByText('Test binder')).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('stays hidden without archived binders', () => {
    renderWithDesign(<ArchivedBinders binders={[]} renderTile={renderTile} />);

    expect(screen.queryByRole('group')).toBeNull();
    expect(screen.queryByText(/Archived binders/)).toBeNull();
  });
});
