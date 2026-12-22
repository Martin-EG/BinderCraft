import { act } from '@react-three/test-renderer';
import type { MeshStandardMaterial } from 'three';
import { Texture, TextureLoader } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { usePickedCardStore } from '@features/binder/data/pickedCardStore';
import { pickedCard } from '@features/binder/testing/pickedCard';

import { LeafStage } from '../testing/LeafStage';
import { renderScene } from '../testing/renderScene';
import { CardMesh } from './CardMesh';

const pocket = { x: 22, y: 6, width: 66, height: 91 };

afterEach(() => {
  vi.restoreAllMocks();
  usePickedCardStore.setState({ cards: [], savedIds: [] });
});

describe('CardMesh', () => {
  it('sits centered in its pocket with visible thickness', async () => {
    const { advance, findMeshes } = await renderScene(
      <LeafStage>
        <CardMesh cardId="sample-1" pocket={pocket} />
      </LeafStage>,
    );
    await advance();
    const [card] = findMeshes('card');
    card?.geometry.computeBoundingBox();
    const box = card?.geometry.boundingBox;

    expect(((box?.min.x ?? 0) + (box?.max.x ?? 0)) / 2).toBeCloseTo(55, 4);
    expect((box?.max.z ?? 0) - (box?.min.z ?? 0)).toBeCloseTo(0.4, 4);
    expect((card?.material as unknown as MeshStandardMaterial[])[4]?.map).toBeTruthy();
  });

  it('replaces the drawn card when the catalog image loads', async () => {
    usePickedCardStore.setState({ cards: [pickedCard], savedIds: [] });
    const image = new Texture<HTMLImageElement>();
    let finish: (() => void) | undefined;
    const load = vi
      .spyOn(TextureLoader.prototype, 'load')
      .mockImplementation((_, onLoad) => {
        finish = () => onLoad?.(image);
        return image;
      });
    const { advance, findMeshes } = await renderScene(
      <LeafStage>
        <CardMesh cardId="picked" pocket={pocket} />
      </LeafStage>,
    );
    const getMap = () =>
      (findMeshes('card')[0]?.material as unknown as MeshStandardMaterial[])[4]?.map;
    await advance();
    expect(load.mock.lastCall?.[0]).toBe('https://assets.tcgdex.net/en/old/4/high.webp');
    expect(getMap()).not.toBe(image);

    await act(async () => finish?.());
    expect(getMap()).toBe(image);
  });
});
