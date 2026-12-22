import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

import '@testing-library/jest-dom/vitest';

configure({ asyncUtilTimeout: 5000 });

afterEach(cleanup);

vi.mock('./apps/web/src/features/binder/data/binderRepository', async () => {
  const { createLocalBinderRepository } =
    await import('./apps/web/src/features/binder/data/createLocalBinderRepository');
  const { createCloudStorage } =
    await import('./apps/web/src/features/binder/testing/createCloudStorage');
  return {
    binderRepository: createLocalBinderRepository(() => createCloudStorage(localStorage)),
  };
});

vi.mock('./apps/web/src/features/binder/data/cardRepository', async () => {
  const { createLocalCardRepository } =
    await import('./apps/web/src/features/binder/data/createLocalCardRepository');
  const { createCloudStorage } =
    await import('./apps/web/src/features/binder/testing/createCloudStorage');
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

HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close() {
  this.open = false;
};

vi.mock('./apps/web/src/features/artwork/data/designRepository', async () => {
  const { createMemoryDesignRepository } =
    await import('./apps/web/src/features/artwork/testing/createMemoryArtwork');
  return { designRepository: createMemoryDesignRepository(localStorage) };
});

vi.mock('./apps/web/src/features/artwork/data/artworkStorage', async () => {
  const { createMemoryArtworkStorage } =
    await import('./apps/web/src/features/artwork/testing/createMemoryArtwork');
  return { artworkStorage: createMemoryArtworkStorage(localStorage) };
});
