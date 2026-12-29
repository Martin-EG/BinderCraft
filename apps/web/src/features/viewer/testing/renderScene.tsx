import { act, create } from '@react-three/test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { Mesh } from 'three';

import { CardCollectionProvider } from '@features/cards/components/CardCollectionProvider';

export const renderScene = async (children: ReactNode) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrap = (content: ReactNode) => (
    <QueryClientProvider client={client}>
      <CardCollectionProvider>{content}</CardCollectionProvider>
    </QueryClientProvider>
  );
  const renderer = await create(wrap(children));
  const findMeshes = (name: string): Mesh[] =>
    renderer.scene
      .findAll(({ instance }) => instance.name === name)
      .map(({ instance }) => instance as Mesh);

  return {
    advance: (frames = 1) => act(() => renderer.advanceFrames(frames, 1 / 60)),
    findMeshes,
    rerender: (content: ReactNode) => renderer.update(wrap(content)),
    unmount: renderer.unmount,
  };
};
