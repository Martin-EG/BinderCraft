import { waitFor } from '@testing-library/react';
import { Texture, TextureLoader } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { LeafStage } from '../testing/LeafStage';
import { renderScene } from '../testing/renderScene';
import { LeafFaceView } from './LeafFaceView';

const binder = buildBinder([{ front: [[0, 1, 'sample-1']] }]);
const face = binder.leaves[0]?.front;

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(binder);
  vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((_, onLoad) => {
    const texture = new Texture<HTMLImageElement>();
    queueMicrotask(() => onLoad?.(texture));
    return texture;
  });
});
afterEach(() => vi.restoreAllMocks());

describe('LeafFaceView', () => {
  it('shows cards, artwork and highlights from shared state', async () => {
    if (!face) throw new Error('Expected a face');
    await designRepository.save({ ...testDesign, revision: 0 });
    const highlight = { faceId: face.id, position: { row: 1, column: 0 } };
    const { findMeshes } = await renderScene(
      <LeafStage>
        <LeafFaceView
          face={face}
          highlights={[highlight, { ...highlight, faceId: 'other' }]}
          textures={{ page: new Texture(), sleeve: new Texture() }}
        />
      </LeafStage>,
    );

    expect(findMeshes('card')).toHaveLength(1);
    expect(findMeshes('protector')).toHaveLength(0);
    expect(findMeshes('highlight')).toHaveLength(1);
    expect(findMeshes('page')[0]?.userData.page).toMatchObject({ faceId: face.id });
    await waitFor(() => expect(findMeshes('artwork')).toHaveLength(1));
  });

  it('slides in only cards that are placed later', async () => {
    const [moved, placed] = [
      buildBinder([{ front: [[1, 1, 'sample-1']] }]),
      buildBinder([
        {
          front: [
            [1, 1, 'sample-1'],
            [0, 0, 'sample-2'],
          ],
        },
      ]),
    ].map(({ leaves }) => leaves[0]?.front);
    if (!face || !moved || !placed) throw new Error('Expected faces');
    const textures = { page: new Texture(), sleeve: new Texture() };
    const stage = (current: typeof face) => (
      <LeafStage>
        <LeafFaceView face={current} highlights={[]} textures={textures} />
      </LeafStage>
    );
    const { advance, findMeshes, rerender } = await renderScene(stage(face));
    const getHeights = () =>
      findMeshes('card').map((card) => card.parent?.position.y ?? Number.NaN);
    expect(getHeights()).toEqual([0]);

    await rerender(stage(moved));
    expect(getHeights()[0]).toBeGreaterThan(0);
    await advance(60);
    await rerender(stage(placed));
    expect(getHeights()).toEqual([0, expect.any(Number)]);
    expect(getHeights()[1]).toBeGreaterThan(0);
  });

  it('puts filled pockets of a toploader binder in protectors', async () => {
    if (!face) throw new Error('Expected a face');
    useWorkspaceStore.getState().open({ ...binder, templateKey: 'toploader-4' });
    const { findMeshes } = await renderScene(
      <LeafStage>
        <LeafFaceView
          face={face}
          highlights={[]}
          textures={{ page: new Texture(), sleeve: new Texture() }}
        />
      </LeafStage>,
    );

    expect(findMeshes('protector')).toHaveLength(1);
  });
});
