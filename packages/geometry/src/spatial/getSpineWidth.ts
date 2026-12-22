import { LEAF_PITCH_MM } from './leafPitch';

const MINIMUM_WIDTH_MM = 36;
const CLEARANCE_MM = 12;

export const getSpineWidth = (leafCount: number): number =>
  Math.max(MINIMUM_WIDTH_MM, leafCount * LEAF_PITCH_MM + CLEARANCE_MM);
