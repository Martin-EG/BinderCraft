import { waitFor } from '@testing-library/react';
import { Texture, TextureLoader } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { artworkFace } from '@features/artwork/testing/artworkFixture';
import { testDesign } from '@features/artwork/testing/designFixture';

import { LeafStage } from '../testing/LeafStage';
import { renderScene } from '../testing/renderScene';
import { ArtworkMeshes } from './ArtworkMeshes';

const renderMeshes = () =>
  renderScene(
    <LeafStage>
      <ArtworkMeshes
        artwork={{ design: testDesign, previewUrl: 'https://files/asset' }}
        face={artworkFace}
        geometry={testTemplate.geometry}
      />
    </LeafStage>,
  );

afterEach(() => vi.restoreAllMocks());

describe('ArtworkMeshes', () => {
  it('draws one insert in each covered pocket', async () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((_, onLoad) => {
      const texture = new Texture<HTMLImageElement>();
      queueMicrotask(() => onLoad?.(texture));
      return texture;
    });
    const { findMeshes } = await renderMeshes();

    await waitFor(() => expect(findMeshes('artwork')).toHaveLength(2));
  });

  it('draws nothing until the image loads', async () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(
      new Texture<HTMLImageElement>(),
    );
    const { findMeshes } = await renderMeshes();

    expect(findMeshes('artwork')).toHaveLength(0);
  });
});
