import { afterEach, describe, expect, it, vi } from 'vitest';

import { useContextLoss } from '../hooks/useContextLoss';
import { useSceneControls } from '../hooks/useSceneControls';
import { renderScene } from '../testing/renderScene';
import { SceneCamera } from './SceneCamera';

vi.mock('../hooks/useContextLoss', () => ({ useContextLoss: vi.fn() }));
vi.mock('../hooks/useSceneControls', () => ({ useSceneControls: vi.fn() }));

afterEach(() => vi.clearAllMocks());

describe('SceneCamera', () => {
  it('connects camera controls and failure reporting', async () => {
    const controls = { current: null };
    const onFailure = vi.fn();
    const onZoomChange = vi.fn();
    const content = { depth: 2, height: 2, width: 4 };
    await renderScene(
      <SceneCamera
        content={content}
        controls={controls}
        onFailure={onFailure}
        onZoomChange={onZoomChange}
      />,
    );

    expect(useSceneControls).toHaveBeenCalledWith(controls, content, onZoomChange);
    expect(useContextLoss).toHaveBeenCalledWith(onFailure);
  });
});
