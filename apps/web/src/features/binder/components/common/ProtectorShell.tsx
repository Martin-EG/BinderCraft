import { InsertFrame } from '@features/artwork/components/InsertFrame';

import type { PocketFit } from '../../types/pocketFit';
import { Shell } from './ProtectorShell.styles';

export const ProtectorShell = ({ aperture, protector }: PocketFit) => {
  if (!protector) return null;
  const { height, width } = protector;

  return (
    <InsertFrame aperture={aperture} trim={{ height, width }}>
      <Shell data-protector />
    </InsertFrame>
  );
};
