import type { CoverPose } from '../types/spatial';

export const getCoverPose = (spineWidth: number, closure: number): CoverPose => {
  const halfSpine = spineWidth / 2;
  const spineAngle = (Math.PI / 2) * closure;
  const boardAngle = Math.PI * closure;
  const hingeX = halfSpine - spineWidth * Math.cos(spineAngle);
  const hingeZ = spineWidth * Math.sin(spineAngle);

  return {
    board: {
      angle: boardAngle,
      x: hingeX + halfSpine * Math.cos(boardAngle),
      z: hingeZ - halfSpine * Math.sin(boardAngle),
    },
    spine: {
      angle: spineAngle,
      x: halfSpine - halfSpine * Math.cos(spineAngle),
      z: halfSpine * Math.sin(spineAngle),
    },
  };
};
