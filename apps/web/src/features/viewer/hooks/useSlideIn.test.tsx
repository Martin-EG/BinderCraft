import { afterEach, describe, expect, it, vi } from 'vitest';

import type { RectMm } from '@bindercraft/geometry';

import { LeafStage } from '../testing/LeafStage';
import { renderScene } from '../testing/renderScene';
import { useReducedMotion } from './useReducedMotion';
import { useSlideIn } from './useSlideIn';

vi.mock('./useReducedMotion', () => ({ useReducedMotion: vi.fn(() => false) }));

const pocket: RectMm = { x: 0, y: 0, width: 60, height: 100 };
const settled = { current: true };

interface ProbeProps {
  readonly canSlide?: boolean;
  readonly isSettled?: { current: boolean };
  readonly rect?: RectMm;
}

const Probe = ({ canSlide, isSettled = settled, rect = pocket }: ProbeProps) => (
  <group name="probe" ref={useSlideIn(rect, isSettled, canSlide)} />
);
const stage = (props: ProbeProps = {}) => (
  <LeafStage>
    <Probe {...props} />
  </LeafStage>
);
const setup = async (props?: ProbeProps) => {
  const scene = await renderScene(stage(props));
  return { ...scene, getHeight: () => scene.findMeshes('probe')[0]?.position.y };
};

afterEach(() => vi.mocked(useReducedMotion).mockReturnValue(false));

describe('useSlideIn', () => {
  it('slides a new card down and stops in the pocket', async () => {
    const { advance, getHeight } = await setup();
    expect(getHeight()).toBe(70);
    await advance(5);
    expect(getHeight()).toBeLessThan(70);
    expect(getHeight()).toBeGreaterThan(0);

    await advance(60);
    expect(getHeight()).toBe(0);
  });

  it('slides again only when the pocket changes', async () => {
    const { advance, getHeight, rerender } = await setup({
      isSettled: { current: false },
    });
    expect(getHeight()).toBe(0);
    await rerender(stage({ rect: { ...pocket } }));
    expect(getHeight()).toBe(0);

    await rerender(stage({ rect: { ...pocket, x: 80 } }));
    expect(getHeight()).toBe(70);
    await advance(60);
    expect(getHeight()).toBe(0);
  });

  it('stays in place when it must not move', async () => {
    const { getHeight } = await setup({ canSlide: false });
    expect(getHeight()).toBe(0);

    vi.mocked(useReducedMotion).mockReturnValue(true);
    const reduced = await setup();
    expect(reduced.getHeight()).toBe(0);
  });
});
