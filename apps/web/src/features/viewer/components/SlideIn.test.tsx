import { expect, it } from 'vitest';

import { LeafStage } from '../testing/LeafStage';
import { renderScene } from '../testing/renderScene';
import { SlideIn } from './SlideIn';

it('moves its content as one piece', async () => {
  const { findMeshes } = await renderScene(
    <LeafStage>
      <SlideIn
        isSettled={{ current: true }}
        pocket={{ x: 0, y: 0, width: 60, height: 100 }}
      >
        <mesh name="content" />
      </SlideIn>
    </LeafStage>,
  );

  expect(findMeshes('content')[0]?.parent?.position.y).toBe(70);
});
