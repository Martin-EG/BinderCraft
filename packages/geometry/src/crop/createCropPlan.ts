import type { CropPlan, CropPlanInput, CropWindow } from '../types/crop';
import type { PocketPosition } from '../types/geometry';
import { mmToPixels } from '../units/mmToPixels';

const isSamePosition = (first: PocketPosition, second: PocketPosition): boolean =>
  first.row === second.row && first.column === second.column;

const assertValidInput = ({ pitch, ppi, region, trim }: CropPlanInput): void => {
  if (region.length === 0) throw new RangeError('Artwork region is empty');
  if (!(ppi > 0)) throw new RangeError('PPI must be positive');
  if (pitch.x < trim.width || pitch.y < trim.height) {
    throw new RangeError('Pocket pitch cannot be smaller than the insert trim');
  }
};

export const createCropPlan = (input: CropPlanInput): CropPlan => {
  assertValidInput(input);

  const { pitch, ppi, region, reserved, trim } = input;
  const columns = region.map(({ column }) => column);
  const rows = region.map(({ row }) => row);
  const firstColumn = Math.min(...columns);
  const firstRow = Math.min(...rows);
  const masterMm = {
    width: (Math.max(...columns) - firstColumn) * pitch.x + trim.width,
    height: (Math.max(...rows) - firstRow) * pitch.y + trim.height,
  };

  const toWindow = (position: PocketPosition): CropWindow => {
    const left = (position.column - firstColumn) * pitch.x;
    const top = (position.row - firstRow) * pitch.y;
    return {
      position,
      trim,
      originMm: { x: left, y: top },
      pixels: {
        left: mmToPixels(left, ppi),
        top: mmToPixels(top, ppi),
        right: mmToPixels(left + trim.width, ppi),
        bottom: mmToPixels(top + trim.height, ppi),
      },
    };
  };

  return {
    masterMm,
    masterPixels: {
      width: mmToPixels(masterMm.width, ppi),
      height: mmToPixels(masterMm.height, ppi),
    },
    windows: region
      .filter((position) => !reserved.some((slot) => isSamePosition(slot, position)))
      .map(toWindow),
  };
};
