import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

import '@testing-library/jest-dom/vitest';

configure({ asyncUtilTimeout: 5000 });

afterEach(cleanup);

vi.mock('./apps/web/src/features/binder/data/binderRepository', async () => {
  const { createLocalBinderRepository } =
    await import('./apps/web/src/features/binder/data/createLocalBinderRepository');
  const { cardRepository } =
    await import('./apps/web/src/features/cards/data/cardRepository');
  const { withPickedCards } =
    await import('./apps/web/src/features/binder/data/withPickedCards');
  const { createCloudStorage } =
    await import('./apps/web/src/features/common/testing/createCloudStorage');
  return {
    binderRepository: withPickedCards(
      createLocalBinderRepository(() => createCloudStorage(localStorage)),
      cardRepository,
    ),
  };
});

vi.mock('./apps/web/src/features/binder/data/binderArchive', async () => {
  const { createLocalArchive } =
    await import('./apps/web/src/features/binder/testing/createLocalArchive');
  return { binderArchive: createLocalArchive(localStorage) };
});

vi.mock('./apps/web/src/features/cards/data/cardRepository', async () => {
  const { createLocalCardRepository } =
    await import('./apps/web/src/features/cards/data/createLocalCardRepository');
  const { createCloudStorage } =
    await import('./apps/web/src/features/common/testing/createCloudStorage');
  return {
    cardRepository: createLocalCardRepository(() => createCloudStorage(localStorage)),
  };
});

vi.stubGlobal('matchMedia', (query: string) => ({
  matches: false,
  media: query,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

Object.defineProperty(document, 'fonts', { value: { load: async () => [] } });

HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true;
};
Element.prototype.scrollIntoView ??= () => undefined;
HTMLDialogElement.prototype.close ??= function close() {
  this.open = false;
};

vi.mock('./apps/web/src/features/artwork/data/designRepository', async () => {
  const { createMemoryDesignRepository } =
    await import('./apps/web/src/features/artwork/testing/createMemoryDesignRepository');
  return { designRepository: createMemoryDesignRepository(localStorage) };
});

vi.mock('./apps/web/src/features/images/data/artworkStorage', async () => {
  const { createMemoryArtworkStorage } =
    await import('./apps/web/src/features/images/testing/createMemoryArtworkStorage');
  return { artworkStorage: createMemoryArtworkStorage(localStorage) };
});

vi.mock('./apps/web/src/features/catalog/data/catalogProvider', async () => {
  const { createMemoryCatalog } =
    await import('./apps/web/src/features/catalog/testing/createMemoryCatalog');
  return { catalogProvider: createMemoryCatalog() };
});
