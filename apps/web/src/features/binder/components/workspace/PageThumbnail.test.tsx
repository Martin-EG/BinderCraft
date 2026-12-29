import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { pickedCard } from '@features/cards/testing/pickedCard';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { PageThumbnail } from './PageThumbnail';

const binder = buildBinder([
  {
    front: [
      [1, 0, pickedCard.id],
      [1, 1, 'sample-1'],
    ],
  },
]);
const face = binder.leaves[0]?.front ?? null;

beforeEach(() => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [pickedCard] });
  useWorkspaceStore.getState().open(binder);
});

describe('PageThumbnail', () => {
  it('shows small card images and artwork in their pockets', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    const { container } = renderWithCards(<PageThumbnail face={face} />);
    const page = container.querySelector('span');

    expect(page?.children).toHaveLength(4);
    const cardImage = page?.children[2]?.querySelector('img');
    expect(cardImage).toHaveAttribute('src', expect.stringContaining('/low.webp'));
    await waitFor(() => expect(page?.children[3]?.querySelector('img')).toBeNull());
    await waitFor(() =>
      expect(page?.children[0]?.querySelector('img')).toBeInTheDocument(),
    );
  });

  it('leaves room for a cover without a page', () => {
    const { container } = renderWithCards(<PageThumbnail face={null} />);

    expect(container.querySelector('span')).toBeEmptyDOMElement();
  });
});
