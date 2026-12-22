import type { useStudio } from '../hooks/useStudio';
import { GapField } from './GapField';
import { LayerSettingsPanel } from './LayerSettingsPanel';
import { LayersPanel } from './LayersPanel';

interface DesignControlsProps {
  readonly studio: ReturnType<typeof useStudio>;
}

export const DesignControls = ({
  studio: { addImage, gapMode, imageError, plan, setGapMode, stack },
}: DesignControlsProps) => {
  const settings =
    stack.selected && plan ? (
      <LayerSettingsPanel artboard={plan.masterMm} layer={stack.selected} stack={stack} />
    ) : null;

  return (
    <>
      <LayersPanel
        error={imageError}
        onAdd={(file) => void addImage(file)}
        stack={stack}
      />
      {settings}
      <GapField onChange={setGapMode} value={gapMode} />
    </>
  );
};
