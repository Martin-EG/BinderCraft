import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { binderTemplates } from '@bindercraft/domain';
import {
  bendLeafPoint,
  getFaceSize,
  getLeafBinding,
  getSpineWidth,
} from '@bindercraft/geometry';

import { getCoverSize } from './coverSize';
import { createOrbit } from './createOrbit';

const PROGRESS_STEPS = Array.from({ length: 21 }, (_, index) => index / 20);

const cases = binderTemplates.flatMap((template) =>
  [1, template.maxLeaves].flatMap((leafCount) =>
    [1, 1.6].map((aspect) => ({ aspect, key: template.key, leafCount, template })),
  ),
);

describe('createOrbit framing', () => {
  it.each(cases)(
    'keeps a turning page of $key in view with $leafCount leaves at $aspect',
    ({ aspect, leafCount, template }) => {
      const { leaf, geometry } = template;
      const size = getFaceSize(geometry);
      const cover = getCoverSize(size);
      const spineWidth = getSpineWidth(leafCount, leaf.pitch);
      const camera = new PerspectiveCamera(35, aspect);
      createOrbit(camera, document.createElement('div'), aspect, {
        depth: cover.width + spineWidth,
        height: cover.height,
        width: cover.width * 2 + spineWidth,
      });
      camera.updateMatrixWorld();

      const points = PROGRESS_STEPS.flatMap((progress) => {
        const point = { distance: size.width, offset: 0 };
        const edge = bendLeafPoint(point, size.width, progress, leaf.maxBend);
        const binding = getLeafBinding({
          closure: 0,
          leafCount,
          leafIndex: 0,
          leafPitch: leaf.pitch,
          progress,
        });
        return [-1, 1].map((side) =>
          new Vector3(
            binding.x + edge.x,
            (side * size.height) / 2,
            binding.z + edge.z,
          ).project(camera),
        );
      });

      expect(Math.max(...points.map(({ x }) => Math.abs(x)))).toBeLessThan(1);
      expect(Math.max(...points.map(({ y }) => Math.abs(y)))).toBeLessThan(1);
    },
  );
});
