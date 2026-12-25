export type SheetDragResult = 'close' | 'collapse' | 'expand' | 'stay';

interface SheetDrag {
  readonly canExpand: boolean;
  readonly distance: number;
  readonly isExpanded: boolean;
}

const COMMIT_DISTANCE_PX = 48;

export const resolveSheetDrag = ({
  canExpand,
  distance,
  isExpanded,
}: SheetDrag): SheetDragResult => {
  if (Math.abs(distance) < COMMIT_DISTANCE_PX) return 'stay';
  if (distance > 0) return isExpanded ? 'collapse' : 'close';
  return canExpand && !isExpanded ? 'expand' : 'stay';
};
