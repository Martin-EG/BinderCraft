import type { ReactNode } from 'react';

import { testTemplate } from '@bindercraft/domain/testing';
import { getFaceSize } from '@bindercraft/geometry';

import { LeafFaceContext } from '../hooks/useLeafFace';

const surface = {
  faceSize: getFaceSize(testTemplate.geometry),
  getProgress: () => 0,
  side: 'front' as const,
};

export const LeafStage = ({ children }: { readonly children: ReactNode }) => (
  <LeafFaceContext value={surface}>{children}</LeafFaceContext>
);
