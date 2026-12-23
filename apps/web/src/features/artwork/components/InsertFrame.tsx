import type { ReactNode } from 'react';

import type { SizeMm } from '@bindercraft/geometry';
import { centerRect, toRelativeRect } from '@bindercraft/geometry';

import { InsertWindow } from './InsertPreview.styles';

interface InsertFrameProps {
  readonly aperture: SizeMm;
  readonly children: ReactNode;
  readonly trim: SizeMm;
}

export const InsertFrame = ({ aperture, children, trim }: InsertFrameProps) => {
  const rect = centerRect(trim, { x: 0, y: 0, ...aperture });
  return <InsertWindow $rect={toRelativeRect(rect, aperture)}>{children}</InsertWindow>;
};
