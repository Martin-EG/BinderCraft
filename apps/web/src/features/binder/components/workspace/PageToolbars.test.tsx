import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { PageToolbars } from './PageToolbars';

const getStore = () => useWorkspaceStore.getState();
const getArtLinks = () =>
  screen.getAllByRole('link').map((link) => link.getAttribute('href'));

beforeEach(() => getStore().close());
afterEach(() => vi.restoreAllMocks());

describe('PageToolbars', () => {
  it('offers the actions of the visible pages only', () => {
    getStore().open(buildBinder());
    getStore().goToPage(1);
    const { unmount } = renderFeature(<PageToolbars />);
    expect(getArtLinks()).toEqual([
      '/binders/binder/art/leaf-0-back',
      '/binders/binder/art/leaf-1-front',
    ]);
    unmount();

    mockScreenWidth(390);
    renderFeature(<PageToolbars />);
    expect(getArtLinks()).toEqual(['/binders/binder/art/leaf-0-back']);
  });

  it('is empty when read-only', () => {
    getStore().open(buildBinder(), { isReadOnly: true });
    const { container } = renderFeature(<PageToolbars />);

    expect(container.querySelector('a, button')).toBeNull();
  });
});
