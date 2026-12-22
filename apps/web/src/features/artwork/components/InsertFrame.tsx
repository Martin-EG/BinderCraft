import type { ReactNode } from 'react';

import type { SizeMm } from '@bindercraft/geometry';
import { toRelativeRect } from '@bindercraft/geometry';

import { InsertWindow } from './InsertPreview.styles';

interface InsertFrameProps {
  readonly aperture: SizeMm;
  readonly children: ReactNode;
  readonly trim: SizeMm;
}

export const InsertFrame = ({ aperture, children, trim }: InsertFrameProps) => {
  const rect = {
    x: (aperture.width - trim.width) / 2,
    y: (aperture.height - trim.height) / 2,
    ...trim,
  };
  return <InsertWindow $rect={toRelativeRect(rect, aperture)}>{children}</InsertWindow>;
};
