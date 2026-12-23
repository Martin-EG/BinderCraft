const MINIMUM_WIDTH_MM = 36;
const CLEARANCE_MM = 12;

export const getSpineWidth = (leafCount: number, leafPitch: number): number =>
  Math.max(MINIMUM_WIDTH_MM, leafCount * leafPitch + CLEARANCE_MM);
