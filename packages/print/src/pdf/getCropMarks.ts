import type { RectMm } from '@bindercraft/geometry';

const MARK_OFFSET = 1.5;
const MARK_LENGTH = 3.5;

interface LineMm {
  readonly start: { readonly x: number; readonly y: number };
  readonly end: { readonly x: number; readonly y: number };
}

export const getCropMarks = ({ height, width, x, y }: RectMm): LineMm[] => {
  const horizontalSpans = [
    [x - MARK_OFFSET - MARK_LENGTH, x - MARK_OFFSET],
    [x + width + MARK_OFFSET, x + width + MARK_OFFSET + MARK_LENGTH],
  ] as const;
  const verticalSpans = [
    [y - MARK_OFFSET - MARK_LENGTH, y - MARK_OFFSET],
    [y + height + MARK_OFFSET, y + height + MARK_OFFSET + MARK_LENGTH],
  ] as const;

  return [
    ...[y, y + height].flatMap((edge) =>
      horizontalSpans.map(([from, to]) => ({
        start: { x: from, y: edge },
        end: { x: to, y: edge },
      })),
    ),
    ...[x, x + width].flatMap((edge) =>
      verticalSpans.map(([from, to]) => ({
        start: { x: edge, y: from },
        end: { x: edge, y: to },
      })),
    ),
  ];
};
