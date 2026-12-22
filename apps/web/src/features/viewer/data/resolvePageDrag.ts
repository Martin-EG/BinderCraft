import type { FaceSide } from '@bindercraft/domain';

interface PageDrag {
  readonly distance: number;
  readonly side: FaceSide;
  readonly spreadCount: number;
  readonly spreadIndex: number;
  readonly turnDistance: number;
}

interface PageDragResult {
  readonly position: number;
  readonly target: number;
}

const COMMIT_PROGRESS = 0.25;
const clamp = (value: number, minimum: number, maximum: number): number =>
  Math.max(minimum, Math.min(maximum, value));

export const resolvePageDrag = ({
  distance,
  side,
  spreadCount,
  spreadIndex,
  turnDistance,
}: PageDrag): PageDragResult => {
  const progress = -distance / turnDistance;
  const turn = side === 'front' ? clamp(progress, 0, 1) : clamp(progress, -1, 0);
  const position = clamp(spreadIndex + turn, 0, spreadCount - 1);
  const isCommitted = Math.abs(position - spreadIndex) >= COMMIT_PROGRESS;

  return {
    position,
    target: isCommitted ? spreadIndex + Math.sign(turn) : spreadIndex,
  };
};
