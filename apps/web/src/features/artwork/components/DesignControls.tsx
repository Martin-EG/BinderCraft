import type { SizeMm } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import type { useStudioLayers } from '../hooks/useStudioLayers';
import { GapField } from './GapField';
import { LayerSettingsPanel } from './LayerSettingsPanel';
import { LayersPanel } from './LayersPanel';

interface DesignControlsProps {
  readonly artboard: SizeMm | undefined;
  readonly gapMode: GapMode;
  readonly onGapModeChange: (gapMode: GapMode) => void;
  readonly studio: ReturnType<typeof useStudioLayers>;
}

export const DesignControls = ({
  artboard,
  gapMode,
  onGapModeChange,
  studio: { addImage, imageError, stack },
}: DesignControlsProps) => {
  const settings =
    stack.selected && artboard ? (
      <LayerSettingsPanel artboard={artboard} layer={stack.selected} stack={stack} />
    ) : null;

  return (
    <>
      <LayersPanel
        error={imageError}
        onAdd={(file) => void addImage(file)}
        stack={stack}
      />
      {settings}
      <GapField onChange={onGapModeChange} value={gapMode} />
    </>
  );
};
