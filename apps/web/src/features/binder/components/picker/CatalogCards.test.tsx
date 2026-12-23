import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { catalogProvider } from '@features/catalog/data/catalogProvider';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { CatalogCards } from './CatalogCards';

const search = (query: string) => userEvent.type(screen.getByRole('searchbox'), query);

beforeEach(() => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [], savedIds: [] });
  useWorkspaceStore.getState().open(buildBinder());
});
afterEach(() => vi.restoreAllMocks());

describe('CatalogCards', () => {
  it('finds and toggles a printing', async () => {
    const { container } = renderFeature(<CatalogCards />);
    await search('sparkit 4/102');
    const card = await screen.findByRole('button', { name: /Old set · 4\/102/ });
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'false');

    fireEvent.dragStart(card, { dataTransfer: { setData: vi.fn() } });
    expect(card).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows long results in parts', async () => {
    const cards = Array.from({ length: 70 }, (_, index) => ({
      id: `new-${index}`,
      imageUrl: null,
      name: 'Sparkit',
      number: String(index),
      setId: 'new',
    }));
    vi.spyOn(catalogProvider, 'listCards').mockResolvedValue(cards);
    renderFeature(<CatalogCards />);
    await search('sparkit');
    expect(await screen.findByText('70 printings')).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(60);

    await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(70);
    expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument();
  });
});
